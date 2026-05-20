import { Menu, LogOut, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import RoleBadge from "./RoleBadge";
import { motion } from "framer-motion";
import { DURATION, easeSmooth } from "../motion/config";

export default function Navbar({ onMenuClick }) {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header
      className={`glass-nav sticky top-0 z-40 flex h-16 shrink-0 items-center justify-between border-b px-4 lg:px-8 ${
        isAdmin
          ? "border-zinc-200/80 bg-white/85"
          : "border-cyan-200/40 bg-white/90"
      }`}
    >
      <button
        type="button"
        onClick={onMenuClick}
        className={`rounded-xl p-2 lg:hidden ${
          isAdmin ? "text-zinc-600 hover:bg-zinc-100" : "text-slate-600 hover:bg-cyan-50"
        }`}
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      <div className="hidden lg:block">
        <div className="flex items-center gap-3">
          <motion.div
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: DURATION.micro, ease: easeSmooth }}
            className={`flex h-9 w-9 items-center justify-center rounded-xl ring-1 ring-black/5 ${
              isAdmin
                ? "bg-gradient-to-br from-amber-400 to-orange-500"
                : "bg-gradient-to-br from-cyan-400 to-teal-500"
            }`}
          >
            <Sparkles className="h-4 w-4 text-white" />
          </motion.div>
          <div>
            <h1
              className={`text-lg font-bold tracking-tight ${
                isAdmin ? "text-zinc-900" : "text-slate-900"
              }`}
            >
              {isAdmin ? "Command center" : "Workspace"}
            </h1>
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
              {isAdmin ? "Full organization access" : "Your projects & tasks"}
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-3 sm:flex">
          <span className="max-w-[140px] truncate text-sm font-semibold text-slate-800">{user?.name}</span>
          <RoleBadge role={user?.role} size="sm" />
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            isAdmin
              ? "border border-zinc-200 bg-white text-zinc-700 shadow-sm hover:bg-zinc-50"
              : "border border-cyan-200/60 bg-white text-slate-700 shadow-sm hover:bg-cyan-50/50"
          }`}
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}
