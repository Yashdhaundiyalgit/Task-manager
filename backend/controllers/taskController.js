const prisma = require("../utils/prisma");
const { userSelect } = require("../utils/userSelect");
const { canAccessProject } = require("../middleware/projectAccess");
const { validateAssignedUserIds } = require("../utils/taskAssignee");

const assignmentInclude = {
  assignments: {
    orderBy: { id: "asc" },
    select: {
      id: true,
      taskId: true,
      userId: true,
      createdAt: true,
      user: { select: userSelect },
    },
  },
};

const taskInclude = {
  project: { select: { id: true, title: true } },
  ...assignmentInclude,
  createdBy: { select: userSelect },
};

const taskIncludeWithComments = {
  ...taskInclude,
  comments: {
    orderBy: { createdAt: "asc" },
    include: { author: { select: userSelect } },
  },
};

/** Parse assignment list from POST/PUT body. `undefined` = omit field (PATCH no-change). */
function parseAssignedUserIdsFromBody(body, { forCreate = false } = {}) {
  if (body.assignedUserIds !== undefined) {
    if (!Array.isArray(body.assignedUserIds)) {
      return { error: "assignedUserIds must be an array of user IDs" };
    }
    const ids = [...new Set(body.assignedUserIds.map(Number).filter(Number.isFinite))];
    return { ids };
  }

  // Legacy single assignee — still honored for older clients
  if (body.assignedToId !== undefined) {
    const v = body.assignedToId;
    if (v == null || v === "") {
      return { ids: [] };
    }
    const n = Number(v);
    if (!Number.isFinite(n)) {
      return { error: "Invalid assignee" };
    }
    return { ids: [n] };
  }

  if (forCreate) {
    return { ids: [] };
  }
  return { ids: undefined };
}

function userIsTaskAssignee(taskRow, userId) {
  if (!taskRow?.assignments?.length || userId == null) return false;
  return taskRow.assignments.some((a) => a.userId === userId);
}

/** Members see tasks they are assigned to; admins see everything */
const getTasksWhere = (user) => {
  if (user.role === "admin") return {};
  return { assignments: { some: { userId: user.id } } };
};

/** POST /api/tasks — admin only (middleware) */
const createTask = async (req, res) => {
  try {
    const { title, description, status, dueDate, projectId } = req.body;

    if (!title || !projectId) {
      return res.status(400).json({ message: "Title and projectId are required" });
    }

    const allowed = await canAccessProject(req.user.id, req.user.role, projectId);
    if (!allowed) {
      return res.status(403).json({ message: "No access to this project" });
    }

    const parsed = parseAssignedUserIdsFromBody(req.body, { forCreate: true });
    if (parsed.error) {
      return res.status(400).json({ message: parsed.error });
    }

    const assigneeValidation = await validateAssignedUserIds(
      req.user,
      Number(projectId),
      parsed.ids
    );
    if (!assigneeValidation.ok) {
      return res.status(400).json({ message: assigneeValidation.message });
    }

    const task = await prisma.task.create({
      data: {
        title,
        description: description || null,
        status: status || "pending",
        dueDate: dueDate ? new Date(dueDate) : null,
        projectId: Number(projectId),
        createdById: req.user.id,
        assignments:
          assigneeValidation.ids.length > 0
            ? { create: assigneeValidation.ids.map((userId) => ({ userId })) }
            : undefined,
      },
      include: taskInclude,
    });

    res.status(201).json({ message: "Task created", task });
  } catch (error) {
    console.error("Create task error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const getTasks = async (req, res) => {
  try {
    const { projectId, status } = req.query;
    const where = { ...getTasksWhere(req.user) };

    if (projectId) where.projectId = Number(projectId);
    if (status) where.status = status;

    const tasks = await prisma.task.findMany({
      where,
      include: taskInclude,
      orderBy: { createdAt: "desc" },
    });

    res.json({ tasks });
  } catch (error) {
    console.error("Get tasks error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const getTaskStats = async (req, res) => {
  try {
    const where = getTasksWhere(req.user);
    const tasks = await prisma.task.findMany({
      where,
      select: { status: true, dueDate: true },
    });

    const now = new Date();
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === "completed").length;
    const pending = tasks.filter(
      (t) => t.status === "pending" || t.status === "in_progress"
    ).length;
    const overdue = tasks.filter((t) => {
      if (!t.dueDate || t.status === "completed") return false;
      return new Date(t.dueDate) < now;
    }).length;

    res.json({
      stats: { total, completed, pending, overdue },
    });
  } catch (error) {
    console.error("Task stats error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const getTaskById = async (req, res) => {
  try {
    const id = Number(req.params.id);

    const task = await prisma.task.findUnique({
      where: { id },
      include: taskIncludeWithComments,
    });

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const isAssignedMember =
      req.user.role !== "admin" && userIsTaskAssignee(task, req.user.id);

    if (req.user.role !== "admin" && !isAssignedMember) {
      return res.status(403).json({ message: "You can only view tasks assigned to you" });
    }

    res.json({ task });
  } catch (error) {
    console.error("Get task error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const addTaskComment = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { body: text } = req.body;

    if (!text || !String(text).trim()) {
      return res.status(400).json({ message: "Comment text is required" });
    }

    const task = await prisma.task.findUnique({
      where: { id },
      include: {
        assignments: { select: { userId: true } },
      },
    });
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const ok =
      req.user.role === "member" && userIsTaskAssignee(task, req.user.id);
    if (!ok) {
      return res.status(403).json({
        message:
          "Only assigned team members can post remarks/progress updates. Administrators can view comments only.",
      });
    }

    const comment = await prisma.taskComment.create({
      data: {
        taskId: id,
        userId: req.user.id,
        body: String(text).trim(),
      },
      include: { author: { select: userSelect } },
    });

    res.status(201).json({ message: "Comment added", comment });
  } catch (error) {
    console.error("Add task comment error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const MEMBER_ASSIGNEE_BLOCKED_FIELDS = [
  "title",
  "description",
  "dueDate",
  "assignedUserIds",
  "assignedToId",
  "projectId",
];

const updateTask = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { title, description, status, dueDate, projectId } = req.body;

    const existing = await prisma.task.findUnique({
      where: { id },
      include: { assignments: { select: { userId: true } } },
    });
    if (!existing) {
      return res.status(404).json({ message: "Task not found" });
    }

    const isAdmin = req.user.role === "admin";
    const isAssignee = userIsTaskAssignee(existing, req.user.id);
    const isMemberAssignee = isAssignee && req.user.role === "member";

    // Status changes: only an assigned member; admins read-only on status
    if (status !== undefined) {
      if (!isMemberAssignee) {
        return res.status(403).json({
          message:
            "Only an assigned team member can change task status. Administrators can view status only.",
        });
      }
    }

    // Members can only PATCH status (+ remarks via comments API)
    if (!isAdmin) {
      if (!isAssignee) {
        return res.status(403).json({
          message: "You can only interact with tasks assigned to you",
        });
      }
      if (req.user.role !== "member") {
        return res.status(403).json({
          message: "Administrators cannot edit status or remarks from the member workflow",
        });
      }
      const leaked = MEMBER_ASSIGNEE_BLOCKED_FIELDS.filter((k) => req.body[k] !== undefined);
      if (leaked.length > 0) {
        return res.status(403).json({
          message: "Members can only update task status here. Administrators manage other fields.",
        });
      }
      if (req.body.status === undefined) {
        return res.status(400).json({ message: "Nothing to update" });
      }
    }

    const targetProjectId =
      projectId !== undefined ? Number(projectId) : existing.projectId;

    const allowed = await canAccessProject(
      req.user.id,
      req.user.role,
      targetProjectId
    );

    if (!allowed) {
      return res.status(403).json({ message: "No access to update this task" });
    }

    const parsedAssignments = parseAssignedUserIdsFromBody(req.body);
    if (parsedAssignments.error) {
      return res.status(400).json({ message: parsedAssignments.error });
    }

    let nextAssigneeIds;
    if (isAdmin && parsedAssignments.ids !== undefined) {
      const assigneeValidation = await validateAssignedUserIds(
        req.user,
        targetProjectId,
        parsedAssignments.ids
      );
      if (!assigneeValidation.ok) {
        return res.status(400).json({ message: assigneeValidation.message });
      }
      nextAssigneeIds = assigneeValidation.ids;
    } else if (!isAdmin && parsedAssignments.ids !== undefined) {
      return res.status(403).json({ message: "Only administrators can change task assignment" });
    }

    const data = {};
    if (isAdmin) {
      if (title !== undefined) data.title = title;
      if (description !== undefined) data.description = description;
      if (dueDate !== undefined) data.dueDate = dueDate ? new Date(dueDate) : null;
      if (projectId !== undefined) data.projectId = Number(projectId);
      if (nextAssigneeIds !== undefined) {
        data.assignments = {
          deleteMany: {},
          create: nextAssigneeIds.map((userId) => ({ userId })),
        };
      }
    }
    if (isMemberAssignee && status !== undefined) data.status = status;

    if (Object.keys(data).length === 0) {
      return res.status(400).json({ message: "Nothing to update" });
    }

    const task = await prisma.task.update({
      where: { id },
      data,
      include: taskInclude,
    });

    res.json({ message: "Task updated", task });
  } catch (error) {
    console.error("Update task error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const deleteTask = async (req, res) => {
  try {
    const id = Number(req.params.id);

    const existing = await prisma.task.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ message: "Task not found" });
    }

    await prisma.task.delete({ where: { id } });

    res.json({ message: "Task deleted" });
  } catch (error) {
    console.error("Delete task error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  createTask,
  getTasks,
  getTaskStats,
  getTaskById,
  addTaskComment,
  updateTask,
  deleteTask,
};
