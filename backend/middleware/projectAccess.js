const prisma = require("../utils/prisma");

/** Check if user is project creator, member, or admin */
const canAccessProject = async (userId, userRole, projectId) => {
  if (userRole === "admin") return true;

  const project = await prisma.project.findUnique({
    where: { id: Number(projectId) },
    include: { members: true },
  });

  if (!project) return false;
  if (project.createdById === userId) return true;

  return project.members.some((m) => m.userId === userId);
};

const requireProjectAccess = async (req, res, next) => {
  try {
    const projectId = req.params.id || req.body.projectId;
    if (!projectId) {
      return res.status(400).json({ message: "Project ID is required" });
    }

    const allowed = await canAccessProject(
      req.user.id,
      req.user.role,
      projectId
    );

    if (!allowed) {
      return res.status(403).json({ message: "No access to this project" });
    }

    next();
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { canAccessProject, requireProjectAccess };
