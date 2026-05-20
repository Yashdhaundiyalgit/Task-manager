/** Coerce IDs from API (sometimes string) so Set/has() and comparisons work. */
export function normalizeUserId(raw) {
  if (raw == null || raw === "") return null;
  const n = typeof raw === "number" && Number.isFinite(raw) ? raw : Number(raw);
  return Number.isFinite(n) ? n : null;
}

/** Sorted unique assignee user ids for this task */
export function getTaskAssignmentUserIds(task) {
  if (!task?.assignments?.length) return [];
  const ids = task.assignments
    .map((a) => normalizeUserId(a.userId ?? a.user?.id))
    .filter((id) => id != null);
  return [...new Set(ids)];
}

/** Maps API `task.assignments` to `{ id, name, ... }[]` */
export function getTaskAssigneeUsers(task) {
  if (!task?.assignments?.length) return [];
  return task.assignments.map((a) => a.user).filter(Boolean);
}

export function isUserAssignedToTask(task, userId) {
  const uid = normalizeUserId(userId);
  if (uid == null || !task?.assignments?.length) return false;
  return task.assignments.some(
    (a) => normalizeUserId(a.userId ?? a.user?.id) === uid
  );
}

export function formatAssigneeNames(task) {
  const users = getTaskAssigneeUsers(task);
  if (users.length === 0) return "";
  return users.map((u) => u.name).join(", ");
}

/**
 * Member list view: don't enumerate co-assignees; show only the viewer's name.
 */
export function formatAssigneeNamesForMemberView(task, viewer) {
  const uid = normalizeUserId(viewer?.id);
  if (uid == null || !isUserAssignedToTask(task, uid)) return "—";
  const name = viewer?.name?.trim();
  return name || "—";
}
