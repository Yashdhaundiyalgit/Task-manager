import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { createTask } from "../api/taskApi";
import { getProjects, getProjectAssignees } from "../api/projectApi";
import PageHeader from "../components/PageHeader";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { DURATION, easeSmooth } from "../motion/config";

export default function TaskForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "",
    description: "",
    status: "pending",
    dueDate: "",
    projectId: "",
  });
  const [selectedAssigneeIds, setSelectedAssigneeIds] = useState(() => new Set());
  const [projects, setProjects] = useState([]);
  const [assignees, setAssignees] = useState([]);
  const [loadingAssignees, setLoadingAssignees] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getProjects()
      .then(({ data }) => setProjects(data.projects))
      .catch(() => toast.error("Failed to load projects"));
  }, []);

  useEffect(() => {
    const pid = form.projectId;
    if (!pid) {
      setAssignees([]);
      return;
    }
    let cancelled = false;
    setLoadingAssignees(true);
    getProjectAssignees(pid)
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
  }, [form.projectId]);

  useEffect(() => {
    setSelectedAssigneeIds(new Set());
  }, [form.projectId]);

  const sortedAssignees = useMemo(
    () =>
      [...assignees].sort((a, b) =>
        (a.name || "").localeCompare(b.name || "", undefined, { sensitivity: "base" })
      ),
    [assignees]
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const toggleAssignee = (userId) => {
    setSelectedAssigneeIds((prev) => {
      const next = new Set(prev);
      if (next.has(userId)) next.delete(userId);
      else next.add(userId);
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.projectId) {
      toast.error("Title and project are required");
      return;
    }
    setLoading(true);
    try {
      await createTask({
        ...form,
        assignedUserIds: [...selectedAssigneeIds],
        dueDate: form.dueDate || null,
      });
      toast.success("Task created!");
      navigate("/tasks");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create task");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: DURATION.enter, ease: easeSmooth }}
      className="mx-auto max-w-xl space-y-8"
    >
      <PageHeader
        title="Create task"
        subtitle="Pick a project, define the work, and assign one or more teammates."
      />

      <div className="glass-panel border-amber-200/50 p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-800">
              Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Design homepage mockup"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm shadow-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200/80"
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-800">Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={3}
              placeholder="Describe the task…"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm shadow-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200/80"
            />
          </div>

          <div className="grid grid-cols-2 gap-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-800">
                Project <span className="text-rose-500">*</span>
              </label>
              <select
                name="projectId"
                value={form.projectId}
                onChange={handleChange}
                required
                className="w-full cursor-pointer rounded-xl border border-slate-200 px-4 py-3 text-sm shadow-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200/80"
              >
                <option value="">Select project</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-800">Initial status</label>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="w-full cursor-pointer rounded-xl border border-slate-200 px-4 py-3 text-sm shadow-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200/80"
              >
                <option value="pending">Pending</option>
                <option value="in_progress">In progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-5">
            <div className="col-span-2 sm:col-span-1">
              <label className="mb-2 block text-sm font-semibold text-slate-800">
                Assign (multi-select)
              </label>
              <div
                className="max-h-44 overflow-y-auto rounded-xl border border-slate-200 bg-white/50 px-2 py-2 text-sm shadow-inner"
                aria-busy={loadingAssignees}
              >
                {!form.projectId ? (
                  <p className="px-2 py-3 text-slate-400">Pick a project first.</p>
                ) : loadingAssignees ? (
                  <p className="px-2 py-3 text-slate-400">Loading people…</p>
                ) : sortedAssignees.length === 0 ? (
                  <p className="px-2 py-3 text-slate-400">No people available.</p>
                ) : (
                  <ul className="space-y-0.5">
                    {sortedAssignees.map((u) => (
                      <li key={u.id}>
                        <label className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2 transition hover:bg-amber-50/80">
                          <input
                            type="checkbox"
                            checked={selectedAssigneeIds.has(u.id)}
                            onChange={() => toggleAssignee(u.id)}
                            className="rounded border-slate-300 text-slate-700 focus:ring-slate-400"
                          />
                          <span className="font-medium text-slate-800">{u.name}</span>
                        </label>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <p className="mt-2 text-xs text-slate-500">
                Leave unassigned or select multiple people for shared ownership.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-800">Due date</label>
              <input
                type="date"
                name="dueDate"
                value={form.dueDate}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm shadow-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200/80"
              />
            </div>
          </div>

          <div className="flex gap-4 pt-2">
            <button
              type="button"
              onClick={() => navigate("/tasks")}
              className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 shadow-sm transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-amber-500/25 transition hover:from-amber-600 hover:to-orange-700 disabled:opacity-60"
            >
              {loading ? "Creating…" : "Create task"}
            </button>
          </div>
        </form>
      </div>
    </motion.div>
  );
}
