import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { DURATION, easeSmooth } from "../motion/config";

export default function StatCard({ title, value, icon: Icon, color, delay = 0 }) {
  const { isAdmin } = useAuth();
  const colors = {
    indigo: "from-indigo-500 to-violet-600 shadow-indigo-500/20",
    emerald: "from-emerald-500 to-teal-600 shadow-emerald-500/20",
    amber: "from-amber-500 to-orange-500 shadow-amber-500/25",
    rose: "from-rose-500 to-pink-600 shadow-rose-500/20",
  };
  const iconGrad = colors[color] || colors.indigo;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: DURATION.enter, ease: easeSmooth }}
      whileHover={{
        y: -2,
        transition: { type: "tween", duration: DURATION.hover, ease: easeSmooth },
      }}
      className={`glass-panel relative overflow-hidden p-5 ${
        isAdmin ? "hover:shadow-amber-500/10" : "hover:shadow-cyan-500/10"
      }`}
    >
      <div
        className={`pointer-events-none absolute -right-4 -top-4 h-24 w-24 rounded-full opacity-[0.08] blur-2xl ${
          isAdmin ? "bg-amber-400" : "bg-cyan-400"
        }`}
        aria-hidden
      />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</p>
          <motion.p
            initial={{ scale: 0.98 }}
            animate={{ scale: 1 }}
            transition={{ duration: DURATION.micro, ease: easeSmooth }}
            className="mt-2 text-3xl font-bold tabular-nums tracking-tight text-slate-900"
          >
            {value}
          </motion.p>
        </div>
        {Icon && (
          <div className={`rounded-2xl bg-gradient-to-br p-3 shadow-lg ${iconGrad}`}>
            <Icon className="h-5 w-5 text-white" />
          </div>
        )}
      </div>
    </motion.div>
  );
}
