import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getProjects, deleteProject } from "../api/projectApi";
import LoadingSpinner from "../components/LoadingSpinner";
import PageHeader from "../components/PageHeader";
import toast from "react-hot-toast";
import { Plus, Trash2, Users, ClipboardList } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { motion } from "framer-motion";
import { DURATION, easeSmooth } from "../motion/config";

export default function Projects() {
  const { isAdmin } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchProjects = async () => {
    try {
      const { data } = await getProjects();
      setProjects(data.projects);
    } catch {
      toast.error("Failed to load projects");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete project and all its tasks?")) return;
    try {
      await deleteProject(id);
      toast.success("Project deleted");
      setProjects((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      toast.error(err.response?.data?.message || "Delete failed");
    }
  };

  if (loading) return <LoadingSpinner message="Loading projects…" />;

  const primaryBtn = isAdmin
    ? "bg-gradient-to-r from-amber-500 to-orange-600 shadow-lg shadow-amber-500/25 hover:from-amber-600 hover:to-orange-700"
    : "bg-gradient-to-r from-cyan-500 to-teal-600 shadow-lg shadow-cyan-500/25 hover:from-cyan-600 hover:to-teal-700";

  return (
    <div className="space-y-8">
      <PageHeader
        title={isAdmin ? "Projects" : "Your projects"}
        subtitle={
          isAdmin
            ? "Stand up initiatives, invite the right people, then route work from Tasks."
            : "Spaces your administrator added you to—jump into Tasks to see what you own."
        }
        action={
          isAdmin ? (
            <Link
              to="/projects/new"
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold text-white transition ${primaryBtn}`}
            >
              <Plus className="h-4 w-4" />
              New project
            </Link>
          ) : null
        }
      />

      {projects.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.99 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: DURATION.enter, ease: easeSmooth }}
          className="glass-panel border-2 border-dashed border-slate-200/80 py-20 text-center"
        >
          <ClipboardList className="mx-auto h-12 w-12 text-slate-300" />
          <p className="mt-4 font-medium text-slate-600">
            {isAdmin ? "No projects yet—create your first one." : "You’re not on a project yet."}
          </p>
          {isAdmin ? (
            <Link
              to="/projects/new"
              className="mt-3 inline-block text-sm font-bold text-amber-700 underline-offset-4 hover:underline"
            >
              Create project
            </Link>
          ) : (
            <p className="mt-2 text-xs text-slate-400">Ask your admin to invite you to a team.</p>
          )}
        </motion.div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, i) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: Math.min(i * 0.05, 0.3),
                duration: DURATION.enter,
                ease: easeSmooth,
              }}
              className="interactive-card glass-panel group flex flex-col p-6"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-bold text-slate-900">{project.title}</h3>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => handleDelete(project.id)}
                    className="shrink-0 rounded-xl p-2 text-slate-400 opacity-0 transition group-hover:opacity-100 hover:bg-rose-50 hover:text-rose-600"
                    title="Delete project"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
              {project.description && (
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">{project.description}</p>
              )}
              <div className="mt-5 flex flex-wrap gap-4 text-xs font-medium text-slate-500">
                {isAdmin && project.createdBy && <span>Lead: {project.createdBy.name}</span>}
                <span className="flex items-center gap-1">
                  <Users className="h-3.5 w-3.5" />
                  {project.members?.length ?? 0} members
                </span>
                <span className="flex items-center gap-1">
                  <ClipboardList className="h-3.5 w-3.5" />
                  {project.tasks?.length ?? 0} tasks
                </span>
              </div>
              <Link
                to={`/tasks?projectId=${project.id}`}
                className={`mt-auto pt-6 text-center text-sm font-bold transition ${
                  isAdmin
                    ? "text-amber-700 hover:text-amber-900"
                    : "text-cyan-700 hover:text-cyan-900"
                }`}
              >
                View tasks in this project →
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
