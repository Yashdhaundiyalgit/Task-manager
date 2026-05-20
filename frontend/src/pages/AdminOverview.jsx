import { useEffect, useState } from "react";
import { getAdminOverview } from "../api/adminApi";
import StatCard from "../components/StatCard";
import LoadingSpinner from "../components/LoadingSpinner";
import PageHeader from "../components/PageHeader";
import toast from "react-hot-toast";
import { Users, FolderKanban, ListTodo, Shield, User } from "lucide-react";
import { motion } from "framer-motion";
import { DURATION, easeSmooth } from "../motion/config";

export default function AdminOverview() {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAdminOverview()
      .then(({ data }) => setOverview(data.overview))
      .catch((err) =>
        toast.error(err.response?.data?.message || "Failed to load overview")
      )
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner message="Loading admin overview..." />;

  return (
    <div className="space-y-10">
      <PageHeader
        title="Organization overview"
        subtitle="System-wide metrics—visible only to administrators."
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.99 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: DURATION.enter, ease: easeSmooth }}
        className="glass-panel border-amber-200/60 bg-gradient-to-br from-amber-50/90 via-white to-white p-6"
      >
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 p-3 shadow-lg shadow-amber-500/20">
            <Shield className="h-6 w-6 text-white" />
          </div>
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-amber-900/80">Health check</p>
            <p className="text-sm text-amber-800/90">Live counts across users, projects, and workload.</p>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Users" value={overview?.users ?? 0} icon={Users} color="indigo" delay={0} />
        <StatCard title="Admins" value={overview?.admins ?? 0} icon={Shield} color="amber" delay={0.05} />
        <StatCard title="Members" value={overview?.members ?? 0} icon={User} color="indigo" delay={0.1} />
        <StatCard
          title="Projects"
          value={overview?.projects ?? 0}
          icon={FolderKanban}
          color="emerald"
          delay={0.15}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="All tasks" value={overview?.tasks ?? 0} icon={ListTodo} color="indigo" delay={0} />
        <StatCard
          title="Pending"
          value={overview?.tasksByStatus?.pending ?? 0}
          icon={ListTodo}
          color="amber"
          delay={0.05}
        />
        <StatCard
          title="In progress"
          value={overview?.tasksByStatus?.in_progress ?? 0}
          icon={ListTodo}
          color="amber"
          delay={0.1}
        />
        <StatCard
          title="Completed"
          value={overview?.tasksByStatus?.completed ?? 0}
          icon={ListTodo}
          color="emerald"
          delay={0.15}
        />
      </div>
    </div>
  );
}
