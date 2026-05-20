const prisma = require("./prisma");

async function validateTaskAssignee(requestUser, projectId, assignedToId) {
  if (assignedToId == null || assignedToId === "") {
    return { ok: true };
  }

  const uid = Number(assignedToId);
  if (!Number.isFinite(uid)) {
    return { ok: false, message: "Invalid assignee" };
  }

  const assignee = await prisma.user.findUnique({
    where: { id: uid },
    select: { id: true },
  });
  if (!assignee) {
    return { ok: false, message: "Assignee not found" };
  }

  if (requestUser.role === "admin") {
    return { ok: true };
  }

  if (uid === requestUser.id) {
    return { ok: true };
  }

  const project = await prisma.project.findUnique({
    where: { id: Number(projectId) },
    select: {
      createdById: true,
      members: { where: { userId: uid }, select: { userId: true } },
    },
  });

  if (!project) {
    return { ok: false, message: "Project not found" };
  }

  if (project.createdById === uid || project.members.length > 0) {
    return { ok: true };
  }

  return {
    ok: false,
    message: "Assignees must be on this project's team",
  };
}

/** Validates every user id for a task assignment list (deduped). */
async function validateAssignedUserIds(requestUser, projectId, userIds) {
  const unique = [...new Set(userIds.map(Number).filter(Number.isFinite))];
  for (const uid of unique) {
    const r = await validateTaskAssignee(requestUser, projectId, uid);
    if (!r.ok) return r;
  }
  return { ok: true, ids: unique };
}

module.exports = { validateTaskAssignee, validateAssignedUserIds };
