import { useEffect, useState } from "react";
import { getTaskStats } from "../api/taskApi";
import { getProjects } from "../api/projectApi";
import { getAdminOverview } from "../api/adminApi";
import StatCard from "../components/StatCard";
import LoadingSpinner from "../components/LoadingSpinner";
import RolePermissionsCard from "../components/RolePermissionsCard";
import PageHeader from "../components/PageHeader";
import {
  CheckCircle2,
  Clock,
  ListTodo,
  AlertCircle,
  Shield,
  Users,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { DURATION, easeSmooth } from "../motion/config";

export default function Dashboard() {
  const { user, isAdmin } = useAuth();
  const [stats, setStats] = useState(null);
  const [overview, setOverview] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, projRes] = await Promise.all([
          getTaskStats(),
          getProjects(),
        ]);
        setStats(statsRes.data.stats);
        setProjects(projRes.data.projects.slice(0, 5));

        if (isAdmin) {
          const adminRes = await getAdminOverview();
          setOverview(adminRes.data.overview);
        }
      } catch {
        toast.error("Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [isAdmin]);

  if (loading) return <LoadingSpinner message="Loading dashboard..." />;

  return (
    <div className="space-y-8">
      <PageHeader
        title={`Welcome back, ${user?.name?.split(" ")[0] ?? "there"}`}
        subtitle={
          isAdmin
            ? "Create projects, recruit members, assign work, and keep delivery visible end-to-end."
            : "Stay on top of projects you belong to—update status and log progress on your tasks."
        }
      />

      {isAdmin && overview && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DURATION.enter, ease: easeSmooth }}
          className="glass-panel overflow-hidden border border-amber-200/50 bg-gradient-to-br from-amber-50/90 via-white to-white p-6"
        >
          <p className="mb-4 flex items-center gap-2 text-sm font-bold text-amber-900">
            <Shield className="h-5 w-5 text-amber-600" />
            Organization snapshot
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ["Users", overview.users, Users],
              ["Projects", overview.projects, Shield],
              ["Tasks", overview.tasks, ListTodo],
              ["Admins", overview.admins, Shield],
            ].map(([label, val, _], i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{
                  delay: 0.05 * i,
                  duration: DURATION.micro,
                  ease: easeSmooth,
                }}
                className="rounded-2xl border border-amber-100/80 bg-white/90 px-4 py-3 text-center shadow-sm"
              >
                <p className="text-3xl font-bold tabular-nums text-zinc-900">{val}</p>
                <p className="text-xs font-medium text-slate-500">{label}</p>
              </motion.div>
            ))}
          </div>
          <Link
            to="/admin/team"
            className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-amber-800 transition hover:text-amber-950"
          >
            Manage team members →
          </Link>
        </motion.div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <p className="text-sm font-semibold uppercase tracking-wider text-slate-500">
            {isAdmin ? "Task overview" : "Your task pulse"}
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard title="Total" value={stats?.total ?? 0} icon={ListTodo} color="indigo" delay={0} />
            <StatCard title="Done" value={stats?.completed ?? 0} icon={CheckCircle2} color="emerald" delay={0.05} />
            <StatCard title="Active" value={stats?.pending ?? 0} icon={Clock} color="amber" delay={0.1} />
            <StatCard title="Overdue" value={stats?.overdue ?? 0} icon={AlertCircle} color="rose" delay={0.15} />
          </div>
        </div>
        <RolePermissionsCard role={user?.role} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          delay: 0.12,
          duration: DURATION.enter,
          ease: easeSmooth,
        }}
        className="glass-panel overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-slate-100/80 px-6 py-4">
          <h3 className="font-bold text-slate-900">{isAdmin ? "All projects" : "My projects"}</h3>
          <Link
            to="/projects"
            className={`text-sm font-semibold transition ${
              isAdmin ? "text-amber-700 hover:text-amber-900" : "text-cyan-700 hover:text-cyan-900"
            }`}
          >
            View all →
          </Link>
        </div>
        {projects.length === 0 ? (
          <div className="py-14 text-center text-sm text-slate-500">
            {isAdmin ? (
              <>
                No projects yet.{" "}
                <Link to="/projects/new" className="font-semibold text-amber-700 underline-offset-2 hover:underline">
                  Create one
                </Link>
              </>
            ) : (
              "No projects yet. Your administrator will add you to a team."
            )}
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {projects.map((project, i) => (
              <motion.li
                key={project.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  delay: Math.min(i * 0.04, 0.28),
                  duration: DURATION.micro,
                  ease: easeSmooth,
                }}
                className="interactive-row flex items-center justify-between px-6 py-4 hover:bg-slate-50/80"
              >
                <div>
                  <p className="font-semibold text-slate-900">{project.title}</p>
                  <p className="text-xs text-slate-500">
                    {project.tasks?.length ?? 0} tasks · {project.members?.length ?? 0} people
                    {isAdmin && project.createdBy && <> · {project.createdBy.name}</>}
                  </p>
                </div>
                <Link
                  to={`/tasks?projectId=${project.id}`}
                  className={`text-sm font-semibold ${
                    isAdmin ? "text-amber-700 hover:text-amber-900" : "text-cyan-700 hover:text-cyan-900"
                  }`}
                >
                  Tasks →
                </Link>
              </motion.li>
            ))}
          </ul>
        )}
      </motion.div>
    </div>
  );
}
