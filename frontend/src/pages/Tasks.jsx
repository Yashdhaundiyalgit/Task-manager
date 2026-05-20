import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getTasks, deleteTask, updateTask } from "../api/taskApi";
import { getProjects } from "../api/projectApi";
import LoadingSpinner from "../components/LoadingSpinner";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/StatusBadge";
import toast from "react-hot-toast";
import { Plus, Trash2, ClipboardList } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
  formatAssigneeNames,
  formatAssigneeNamesForMemberView,
  isUserAssignedToTask,
} from "../utils/taskAssignees";
import { motion } from "framer-motion";
import { DURATION, easeSmooth } from "../motion/config";

export default function Tasks() {
  const { user, isAdmin } = useAuth();
  const [searchParams] = useSearchParams();
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [filterProjectId, setFilterProjectId] = useState(searchParams.get("projectId") || "");
  const [filterStatus, setFilterStatus] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterProjectId) params.projectId = filterProjectId;
      if (filterStatus) params.status = filterStatus;
      const [tasksRes, projRes] = await Promise.all([
        getTasks(params),
        getProjects(),
      ]);
      setTasks(tasksRes.data.tasks);
      setProjects(projRes.data.projects);
    } catch {
      toast.error("Failed to load tasks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [filterProjectId, filterStatus]);

  const handleDelete = async (taskId) => {
    if (!window.confirm("Delete this task?")) return;
    try {
      await deleteTask(taskId);
      toast.success("Deleted");
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
    } catch (err) {
      toast.error(err.response?.data?.message || "Delete failed");
    }
  };

  const handleStatusChange = async (task, newStatus) => {
    try {
      const { data } = await updateTask(task.id, { status: newStatus });
      setTasks((prev) => prev.map((t) => (t.id === task.id ? data.task : t)));
      toast.success("Status updated");
    } catch {
      toast.error("Failed to update status");
    }
  };

  const formatDate = (d) => (d ? new Date(d).toLocaleDateString() : "—");
  const canEditStatus = (task) =>
    user?.role === "member" && isUserAssignedToTask(task, user?.id);

  if (loading) return <LoadingSpinner message="Loading tasks…" />;

  const filterClass =
    "rounded-xl border border-slate-200/80 bg-white/90 px-4 py-2.5 text-sm font-medium text-slate-800 shadow-sm backdrop-blur outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200/80";

  return (
    <div className="space-y-8">
      <PageHeader
        title={isAdmin ? "All tasks" : "My assigned tasks"}
        subtitle={
          isAdmin
            ? "Every task across projects—create, assign, and delete from here."
            : "Work you’re responsible for: change status inline or open for details and comments."
        }
        action={
          isAdmin ? (
            <Link
              to="/tasks/new"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-amber-500/25 transition hover:from-amber-600 hover:to-orange-700"
            >
              <Plus className="h-4 w-4" />
              New task
            </Link>
          ) : null
        }
      />

      <div className="flex flex-wrap gap-3">
        <select
          value={filterProjectId}
          onChange={(e) => setFilterProjectId(e.target.value)}
          className={filterClass}
        >
          <option value="">All projects</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </select>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className={filterClass}
        >
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="in_progress">In progress</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      {tasks.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: DURATION.enter, ease: easeSmooth }}
          className="glass-panel border-2 border-dashed py-16 text-center"
        >
          <ClipboardList className="mx-auto h-12 w-12 text-slate-300" />
          <p className="mt-4 font-medium text-slate-600">
            {isAdmin ? "No tasks match your filters." : "No tasks assigned to you."}
          </p>
          {isAdmin && (
            <Link to="/tasks/new" className="mt-3 inline-block text-sm font-bold text-amber-700 hover:underline">
              Create a task
            </Link>
          )}
        </motion.div>
      ) : (
        <div className="glass-panel overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr
                  className={`border-b text-left text-xs font-bold uppercase tracking-wider ${
                    isAdmin
                      ? "border-amber-100 bg-amber-50/50 text-amber-900/80"
                      : "border-cyan-100 bg-cyan-50/50 text-cyan-900/80"
                  }`}
                >
                  <th className="px-5 py-4">Title</th>
                  <th className="px-5 py-4">Project</th>
                  <th className="px-5 py-4">{isAdmin ? "Assigned to" : "Assigned"}</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Due</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tasks.map((task, i) => (
                  <motion.tr
                    key={task.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      delay: Math.min(i * 0.03, 0.28),
                      duration: DURATION.micro,
                      ease: easeSmooth,
                    }}
                    className="interactive-row hover:bg-slate-50/90"
                  >
                    <td className="px-5 py-3.5 font-semibold">
                      <Link
                        className={`transition ${
                          isAdmin ? "text-amber-800 hover:text-amber-950" : "text-cyan-800 hover:text-cyan-950"
                        }`}
                        to={`/tasks/${task.id}`}
                      >
                        {task.title}
                      </Link>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{task.project?.title}</td>
                    <td className="px-5 py-3.5 text-slate-600">
                      {isAdmin
                        ? formatAssigneeNames(task) || <span className="text-slate-400">—</span>
                        : formatAssigneeNamesForMemberView(task, user)}
                    </td>
                    <td className="px-5 py-3.5">
                      {canEditStatus(task) ? (
                        <select
                          value={task.status}
                          onChange={(e) => handleStatusChange(task, e.target.value)}
                          className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-medium shadow-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200/80"
                        >
                          <option value="pending">Pending</option>
                          <option value="in_progress">In progress</option>
                          <option value="completed">Completed</option>
                        </select>
                      ) : (
                        <StatusBadge status={task.status} />
                      )}
                    </td>
                    <td className="px-5 py-3.5 tabular-nums text-slate-600">{formatDate(task.dueDate)}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <Link
                          to={`/tasks/${task.id}`}
                          className={`text-xs font-bold ${
                            isAdmin ? "text-amber-700" : "text-cyan-700"
                          }`}
                        >
                          Open
                        </Link>
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => handleDelete(task.id)}
                            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
