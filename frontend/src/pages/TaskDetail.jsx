import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getTask, updateTask, addTaskComment } from "../api/taskApi";
import { getProjectAssignees } from "../api/projectApi";
import LoadingSpinner from "../components/LoadingSpinner";
import StatusBadge from "../components/StatusBadge";
import toast from "react-hot-toast";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { motion } from "framer-motion";
import { DURATION, easeSmooth } from "../motion/config";
import {
  formatAssigneeNames,
  getTaskAssigneeUsers,
  getTaskAssignmentUserIds,
  isUserAssignedToTask,
  normalizeUserId,
} from "../utils/taskAssignees";

export default function TaskDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [commentDraft, setCommentDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [assignees, setAssignees] = useState([]);
  const [loadingAssignees, setLoadingAssignees] = useState(false);
  const [savingAssignment, setSavingAssignment] = useState(false);
  const [pendingAssigneeIds, setPendingAssigneeIds] = useState(() => new Set());

  const assignmentKey = task
    ? getTaskAssignmentUserIds(task)
        .slice()
        .sort((a, b) => a - b)
        .join(",")
    : "";

  const isAssignee = isUserAssignedToTask(task, user?.id);
  const isMemberAssignee = user?.role === "member" && isAssignee;

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await getTask(id);
      setTask(data.task);
    } catch {
      toast.error("Could not load task");
      navigate("/tasks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  useEffect(() => {
    if (!task) return;
    setPendingAssigneeIds(new Set(getTaskAssignmentUserIds(task)));
  }, [task?.id, assignmentKey]);

  useEffect(() => {
    const projectId = task?.project?.id;
    if (!isAdmin || !projectId) {
      setAssignees([]);
      return;
    }
    let cancelled = false;
    setLoadingAssignees(true);
    getProjectAssignees(projectId)
      .then(({ data }) => {
        if (!cancelled) setAssignees(data.users ?? []);
      })
      .catch((err) => {
        toast.error(
          err.response?.data?.message ?? err.message ?? "Could not load people for this project"
        );
        if (!cancelled) setAssignees([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingAssignees(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isAdmin, task?.project?.id]);

  const assigneeOptions = useMemo(() => {
    const list = [...assignees];
    for (const u of getTaskAssigneeUsers(task)) {
      if (u?.id != null && !list.some((x) => x.id === u.id)) list.push(u);
    }
    return list.sort((a, b) =>
      (a.name || "").localeCompare(b.name || "", undefined, { sensitivity: "base" })
    );
  }, [assignees, task]);

  const handleStatus = async (next) => {
    if (!task) return;
    try {
      const { data } = await updateTask(task.id, { status: next });
      setTask((prev) => ({ ...prev, ...data.task }));
      toast.success("Status updated");
    } catch {
      toast.error("Failed to update status");
    }
  };

  const togglePendingAssignee = (userId) => {
    const id = normalizeUserId(userId);
    if (id == null) return;
    setPendingAssigneeIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const saveAssignments = async () => {
    if (!task) return;
    setSavingAssignment(true);
    try {
      const assignedUserIds = [...pendingAssigneeIds];
      const { data } = await updateTask(task.id, { assignedUserIds });
      setTask((prev) => ({ ...prev, ...data.task }));
      toast.success("Assignment updated");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not update assignment");
    } finally {
      setSavingAssignment(false);
    }
  };

  const submitComment = async (e) => {
    e.preventDefault();
    const trimmed = commentDraft.trim();
    if (!trimmed || !task) return;
    setSending(true);
    try {
      const { data } = await addTaskComment(task.id, trimmed);
      setTask((prev) => ({
        ...prev,
        comments: [...(prev.comments || []), data.comment],
      }));
      setCommentDraft("");
      toast.success("Posted");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to comment");
    } finally {
      setSending(false);
    }
  };

  if (loading || !task) return <LoadingSpinner message="Loading task…" />;

  const assignmentSummary = formatAssigneeNames(task);
  const assigneeCount = getTaskAssignmentUserIds(task).length;
  const viewerName = user?.name?.trim() || "";
  const memberAssignmentLine =
    !isAdmin && isAssignee
      ? viewerName
        ? assigneeCount <= 1
          ? viewerName
          : `${viewerName} (+${assigneeCount - 1} other${assigneeCount === 2 ? "" : "s"})`
        : null
      : null;
  const serverIdsArr = getTaskAssignmentUserIds(task).sort((a, b) => a - b);
  const pendingIdsArr = [...pendingAssigneeIds].sort((a, b) => a - b);
  const assignmentDirty =
    serverIdsArr.length !== pendingIdsArr.length ||
    serverIdsArr.some((v, i) => v !== pendingIdsArr[i]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: DURATION.enter, ease: easeSmooth }}
      className="mx-auto max-w-2xl space-y-6"
    >
      <div>
        <Link
          to="/tasks"
          className={`mb-3 inline-flex items-center gap-1.5 text-sm font-semibold transition ${
            isAdmin ? "text-amber-700 hover:text-amber-950" : "text-cyan-700 hover:text-cyan-900"
          }`}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to tasks
        </Link>
        <span
          className={`mb-2 inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest ${
            isAdmin
              ? "bg-amber-100 text-amber-900 ring-1 ring-amber-200/80"
              : "bg-cyan-100 text-teal-900 ring-1 ring-cyan-200/80"
          }`}
        >
          {isAdmin ? "Admin view" : "Member view"}
        </span>
        <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">{task.title}</h1>
            <p className="mt-2 text-sm text-slate-600">
              Project: <span className="font-semibold text-slate-800">{task.project?.title}</span>
              {isAdmin ? (
                assignmentSummary ? (
                  <>
                    {" "}
                    · Assigned: <strong className="text-slate-900">{assignmentSummary}</strong>
                  </>
                ) : (
                  <> · Assigned: —</>
                )
              ) : memberAssignmentLine != null ? (
                <>
                  {" "}
                  · Assigned: <strong className="text-slate-900">{memberAssignmentLine}</strong>
                </>
              ) : (
                <> · Assigned: —</>
              )}
            </p>
          </div>
        </div>
      </div>

      {isAdmin && (
        <div className="glass-panel border-amber-200/50 p-6">
          <h2 className="text-sm font-bold uppercase tracking-wider text-amber-900/90">Assignment</h2>
          <p className="mt-1 text-xs text-slate-500">
            This list shows everyone who can be chosen for this project. Checked names are currently
            assigned. Uncheck someone to remove them, check others to add them, then click{" "}
            <strong>Save assignment</strong>. Any assigned member can update status and post remarks;
            administrators see those read-only.
          </p>
          <div className="mt-3 max-h-48 overflow-y-auto rounded-lg border border-slate-200 px-2 py-2 text-sm">
            {loadingAssignees ? (
              <p className="px-2 py-2 text-slate-400">Loading people…</p>
            ) : assigneeOptions.length === 0 ? (
              <p className="px-2 py-2 text-slate-400">No people available.</p>
            ) : (
              <ul className="space-y-1">
                {assigneeOptions.map((u) => {
                  const uid = normalizeUserId(u.id);
                  return (
                    <li key={u.id}>
                      <label className="flex cursor-pointer items-center gap-2 rounded px-2 py-1 hover:bg-slate-50">
                        <input
                          type="checkbox"
                          checked={uid != null && pendingAssigneeIds.has(uid)}
                          onChange={() => togglePendingAssignee(u.id)}
                          disabled={savingAssignment}
                          className="rounded border-slate-300 text-slate-700 focus:ring-slate-400"
                        />
                        <span>{u.name}</span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={savingAssignment || !assignmentDirty}
              onClick={saveAssignments}
              className="rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-amber-500/20 transition enabled:hover:from-amber-600 enabled:hover:to-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {savingAssignment ? "Saving…" : "Save assignment"}
            </button>
            {assignmentDirty && (
              <span className="text-xs text-amber-600">Unsaved changes</span>
            )}
          </div>
        </div>
      )}

      <div className="glass-panel p-6">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800">Description</h2>
        <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">
          {task.description?.trim() || "No description."}
        </p>
        {task.dueDate && (
          <p className="mt-3 text-xs text-slate-500">
            Due: {new Date(task.dueDate).toLocaleDateString()}
          </p>
        )}
      </div>

      <div className="glass-panel p-6">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800">Status</h2>
        {isMemberAssignee ? (
          <select
            value={task.status}
            onChange={(e) => handleStatus(e.target.value)}
            className="mt-3 max-w-xs w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium shadow-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200/80"
          >
            <option value="pending">Pending</option>
            <option value="in_progress">In progress</option>
            <option value="completed">Completed</option>
          </select>
        ) : (
          <div className="mt-3 space-y-2">
            <StatusBadge status={task.status} />
            {isAdmin && (
              <p className="text-xs text-slate-500">
                Status and remarks are read-only for administrators. Assigned members can update them.
              </p>
            )}
          </div>
        )}
      </div>

      <div className="glass-panel p-6">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800">Comments & progress</h2>
        <ul className="mt-3 max-h-72 space-y-3 overflow-y-auto border-t border-slate-100 pt-3">
          {(task.comments || []).length === 0 ? (
            <li className="text-sm text-slate-400">No comments yet.</li>
          ) : (
            task.comments.map((c) => (
              <li key={c.id} className="rounded-xl border border-slate-100 bg-slate-50/80 px-4 py-3 text-sm shadow-sm">
                <p className="font-medium text-slate-800">{c.author?.name}</p>
                <p className="text-xs text-slate-400">
                  {new Date(c.createdAt).toLocaleString()}
                </p>
                <p className="mt-1 whitespace-pre-wrap text-slate-700">{c.body}</p>
              </li>
            ))
          )}
        </ul>

        {isMemberAssignee && (
          <form onSubmit={submitComment} className="mt-4 border-t border-slate-100 pt-4">
            <textarea
              rows={3}
              value={commentDraft}
              onChange={(e) => setCommentDraft(e.target.value)}
              placeholder="Share an update…"
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm shadow-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200/80"
            />
            <button
              type="submit"
              disabled={sending || !commentDraft.trim()}
              className="mt-3 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-cyan-500/20 transition hover:from-cyan-600 hover:to-teal-700 disabled:opacity-50"
            >
              {sending ? "Posting…" : "Post"}
            </button>
          </form>
        )}
      </div>
    </motion.div>
  );
}
