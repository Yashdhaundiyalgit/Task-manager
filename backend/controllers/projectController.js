const prisma = require("../utils/prisma");
const { userSelect } = require("../utils/userSelect");
const { canAccessProject } = require("../middleware/projectAccess");

const projectInclude = {
  createdBy: { select: userSelect },
  members: {
    include: {
      user: { select: userSelect },
    },
  },
  tasks: {
    include: {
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
      createdBy: { select: userSelect },
    },
    orderBy: { createdAt: "desc" },
  },
};

/** Build where clause: admins see all; members see owned or joined projects */
const getProjectsWhere = (user) => {
  if (user.role === "admin") return {};
  return {
    OR: [
      { createdById: user.id },
      { members: { some: { userId: user.id } } },
    ],
  };
};

/** POST /api/projects */
const createProject = async (req, res) => {
  try {
    const { title, description, memberIds } = req.body;

    if (!title) {
      return res.status(400).json({ message: "Project title is required" });
    }

    const ids = Array.isArray(memberIds) ? memberIds.map(Number) : [];
    const uniqueMemberIds = [...new Set([req.user.id, ...ids])];

    const project = await prisma.project.create({
      data: {
        title,
        description: description || null,
        createdById: req.user.id,
        members: {
          create: uniqueMemberIds.map((userId) => ({ userId })),
        },
      },
      include: projectInclude,
    });

    res.status(201).json({ message: "Project created", project });
  } catch (error) {
    console.error("Create project error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/** GET /api/projects */
const getProjects = async (req, res) => {
  try {
    const projects = await prisma.project.findMany({
      where: getProjectsWhere(req.user),
      include: projectInclude,
      orderBy: { createdAt: "desc" },
    });

    res.json({ projects });
  } catch (error) {
    console.error("Get projects error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/** GET /api/projects/:id */
const getProjectById = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const allowed = await canAccessProject(req.user.id, req.user.role, id);

    if (!allowed) {
      return res.status(403).json({ message: "No access to this project" });
    }

    const project = await prisma.project.findUnique({
      where: { id },
      include: projectInclude,
    });

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    res.json({ project });
  } catch (error) {
    console.error("Get project error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/** PUT /api/projects/:id */
const updateProject = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { title, description, memberIds } = req.body;

    const project = await prisma.project.findUnique({ where: { id } });
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;

    await prisma.project.update({
      where: { id },
      data: updateData,
    });

    // Sync team members if provided
    if (Array.isArray(memberIds)) {
      const uniqueIds = [...new Set([project.createdById, ...memberIds.map(Number)])];

      await prisma.projectMember.deleteMany({ where: { projectId: id } });
      await prisma.projectMember.createMany({
        data: uniqueIds.map((userId) => ({ projectId: id, userId })),
      });
    }

    const updated = await prisma.project.findUnique({
      where: { id },
      include: projectInclude,
    });

    res.json({ message: "Project updated", project: updated });
  } catch (error) {
    console.error("Update project error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/** DELETE /api/projects/:id */
const deleteProject = async (req, res) => {
  try {
    const id = Number(req.params.id);

    const project = await prisma.project.findUnique({ where: { id } });
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    await prisma.project.delete({ where: { id } });

    res.json({ message: "Project deleted" });
  } catch (error) {
    console.error("Delete project error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * Shared: users allowed in task "Assign to" for a project (from DB).
 * Used by GET /api/projects/assignment-users?projectId=
 */
const getProjectAssignees = async (req, res) => {
  try {
    const raw = req.query.projectId ?? req.params?.id;
    const projectId = Number(raw);

    if (!Number.isFinite(projectId)) {
      return res.status(400).json({ message: "Valid projectId is required" });
    }

    const allowed = await canAccessProject(req.user.id, req.user.role, projectId);
    if (!allowed) {
      return res.status(403).json({ message: "No access to this project" });
    }

    if (req.user.role === "admin") {
      const users = await prisma.user.findMany({
        select: userSelect,
        orderBy: { name: "asc" },
      });
      return res.json({ users });
    }

    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        createdBy: { select: userSelect },
        members: { include: { user: { select: userSelect } } },
      },
    });

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    const byId = new Map();
    byId.set(project.createdBy.id, project.createdBy);
    for (const m of project.members) {
      byId.set(m.user.id, m.user);
    }
    const users = Array.from(byId.values()).sort((a, b) =>
      a.name.localeCompare(b.name, undefined, { sensitivity: "base" })
    );
    res.json({ users });
  } catch (error) {
    console.error("getProjectAssignees error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/** GET /api/projects/users/list — admin: all users (for adding members to projects) */
const getUsersForMembers = async (req, res) => {
  try {
    if (req.user.role === "admin") {
      const users = await prisma.user.findMany({
        select: userSelect,
        orderBy: { name: "asc" },
      });
      return res.json({ users });
    }

    return res.status(403).json({ message: "Administrator access required" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
  getProjectAssignees,
  getUsersForMembers,
};
