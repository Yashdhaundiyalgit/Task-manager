import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import RoleBadge from "./RoleBadge";
import { getNavLinks } from "../config/navLinks";
import { motion } from "framer-motion";
import { DURATION, easeSmooth } from "../motion/config";

export default function Sidebar() {
  const { user, isAdmin } = useAuth();
  const links = getNavLinks(isAdmin);

  return (
    <aside
      className={`relative hidden w-72 shrink-0 overflow-hidden lg:block ${
        isAdmin ? "border-r border-zinc-800 bg-zinc-950 text-zinc-100" : "border-r border-cyan-100/40 bg-white"
      }`}
    >
      {isAdmin && (
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          aria-hidden
          style={{
            background:
              "radial-gradient(ellipse 80% 50% at 50% -20%, rgba(245, 158, 11, 0.25), transparent 55%)",
          }}
        />
      )}
      {!isAdmin && (
        <div
          className="pointer-events-none absolute inset-0 opacity-50"
          aria-hidden
          style={{
            background:
              "radial-gradient(ellipse 90% 60% at 0% 0%, rgba(6, 182, 212, 0.12), transparent 50%)",
          }}
        />
      )}

      <div className="relative flex h-full flex-col">
        <div
          className={`border-b px-6 py-5 ${
            isAdmin ? "border-zinc-800/80" : "border-slate-100"
          }`}
        >
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DURATION.micro, ease: easeSmooth }}
            className={`text-xl font-bold tracking-tight ${
              isAdmin
                ? "bg-gradient-to-r from-amber-200 via-amber-300 to-orange-300 bg-clip-text text-transparent"
                : "bg-gradient-to-r from-cyan-600 to-teal-600 bg-clip-text text-transparent"
            }`}
          >
            TaskFlow
          </motion.div>
          <p className={`mt-1 text-xs font-medium ${isAdmin ? "text-zinc-500" : "text-slate-500"}`}>
            {isAdmin ? "Orchestrate teams & delivery" : "Focus on your work"}
          </p>
          {user && (
            <div className="mt-3">
              <RoleBadge role={user.role} size="sm" />
            </div>
          )}
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-4">
          {links.map(({ to, label, icon: Icon, adminOnly }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => {
                const base =
                  "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all duration-200";
                if (adminOnly) {
                  if (isAdmin) {
                    return `${base} ${
                      isActive
                        ? "bg-amber-500/20 text-amber-100 ring-1 ring-amber-400/30"
                        : "text-zinc-400 hover:bg-white/5 hover:text-amber-200/90"
                    }`;
                  }
                  return `${base} ${
                    isActive
                      ? "bg-amber-100 text-amber-950 ring-1 ring-amber-200"
                      : "text-amber-800 hover:bg-amber-50"
                  }`;
                }
                if (isAdmin) {
                  return `${base} ${
                    isActive
                      ? "bg-white/12 text-white ring-1 ring-white/10"
                      : "text-zinc-400 hover:bg-white/5 hover:text-zinc-100"
                  }`;
                }
                return `${base} ${
                  isActive
                    ? "bg-cyan-100/90 text-cyan-950 ring-1 ring-cyan-200/50 shadow-sm"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`;
              }}
            >
              <Icon className="relative z-10 h-5 w-5 shrink-0 opacity-90" />
              <span className="relative z-10">{label}</span>
              {adminOnly && (
                <span
                  className={`relative z-10 ml-auto rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                    isAdmin ? "bg-amber-500/25 text-amber-100" : "bg-amber-200 text-amber-950"
                  }`}
                >
                  Admin
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div
          className={`border-t p-4 text-[11px] leading-relaxed ${
            isAdmin ? "border-zinc-800 text-zinc-500" : "border-slate-100 text-slate-400"
          }`}
        >
          {isAdmin
            ? "Manage projects, members, and task assignment across the org."
            : "Open assigned tasks to update status and share progress updates."}
        </div>
      </div>
    </aside>
  );
}
