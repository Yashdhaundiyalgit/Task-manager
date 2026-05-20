const prisma = require("../utils/prisma");
const { userSelect } = require("../utils/userSelect");
const { canAssignAdmin, MAX_ADMINS } = require("../utils/adminLimit");

/** GET /api/admin/overview — org-wide stats (admin only) */
const getOverview = async (req, res) => {
  try {
    const [userCount, projectCount, taskCount, adminCount, memberCount] =
      await Promise.all([
        prisma.user.count(),
        prisma.project.count(),
        prisma.task.count(),
        prisma.user.count({ where: { role: "admin" } }),
        prisma.user.count({ where: { role: "member" } }),
      ]);

    const tasksByStatus = await prisma.task.groupBy({
      by: ["status"],
      _count: { status: true },
    });

    res.json({
      overview: {
        users: userCount,
        admins: adminCount,
        members: memberCount,
        projects: projectCount,
        tasks: taskCount,
        tasksByStatus: tasksByStatus.reduce((acc, row) => {
          acc[row.status] = row._count.status;
          return acc;
        }, {}),
      },
    });
  } catch (error) {
    console.error("Admin overview error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/** GET /api/admin/users — list all users (admin only) */
const getAllUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        ...userSelect,
        _count: {
          select: {
            createdProjects: true,
            taskAssignments: true,
            projectMembers: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    res.json({ users });
  } catch (error) {
    console.error("Get all users error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/** PATCH /api/admin/users/:id/role — change user role (admin only) */
const updateUserRole = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { role } = req.body;

    if (!["admin", "member"].includes(role)) {
      return res.status(400).json({ message: "Role must be admin or member" });
    }

    if (id === req.user.id) {
      return res.status(400).json({ message: "You cannot change your own role" });
    }

    const target = await prisma.user.findUnique({ where: { id } });
    if (!target) {
      return res.status(404).json({ message: "User not found" });
    }

    // Promote to admin when slot is taken → transfer from current admin to this member
    if (role === "admin" && target.role !== "admin" && !(await canAssignAdmin())) {
      if (req.user.role !== "admin") {
        return res.status(403).json({ message: "Only the admin can transfer the admin role." });
      }

      const [, promoted] = await prisma.$transaction([
        prisma.user.update({
          where: { id: req.user.id },
          data: { role: "member" },
        }),
        prisma.user.update({
          where: { id },
          data: { role: "admin" },
          select: userSelect,
        }),
      ]);

      return res.json({
        message: "Admin role transferred. You are now a Member — please log in again.",
        user: promoted,
        transferred: true,
      });
    }

    // Cannot demote the only admin without transferring to someone else
    if (target.role === "admin" && role === "member") {
      return res.status(400).json({
        message:
          "Cannot remove the only admin. Promote another member to Admin first (that will transfer the role).",
      });
    }

    const user = await prisma.user.update({
      where: { id },
      data: { role },
      select: userSelect,
    });

    res.json({ message: `User role updated to ${role}`, user });
  } catch (error) {
    console.error("Update role error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/** DELETE /api/admin/users/:id — delete user (admin only) */
const deleteUser = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (id === req.user.id) {
      return res.status(400).json({ message: "You cannot delete your own account" });
    }

    const target = await prisma.user.findUnique({ where: { id } });
    if (!target) {
      return res.status(404).json({ message: "User not found" });
    }

    if (target.role === "admin") {
      const adminCount = await prisma.user.count({ where: { role: "admin" } });
      if (adminCount <= 1) {
        return res.status(400).json({ message: "Cannot delete the only admin" });
      }
    }

    await prisma.user.delete({ where: { id } });

    res.json({ message: "User deleted" });
  } catch (error) {
    console.error("Delete user error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { getOverview, getAllUsers, updateUserRole, deleteUser };
