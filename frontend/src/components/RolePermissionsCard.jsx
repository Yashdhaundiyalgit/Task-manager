import { Shield, User, Check, X } from "lucide-react";
import RoleBadge from "./RoleBadge";
import { motion } from "framer-motion";
import { DURATION, easeSmooth } from "../motion/config";

const adminPermissions = [
  { label: "Create projects and add/remove members", allowed: true },
  { label: "Create tasks inside projects and assign people", allowed: true },
  { label: "Assign or reassign tasks (including multiple people per task)", allowed: true },
  { label: "Delete projects and tasks", allowed: true },
  { label: "See organization overview & manage users", allowed: true },
  { label: "View task status and team comments (read-only)", allowed: true },
  { label: "Change task status or post remarks for someone else", allowed: false },
];

const memberPermissions = [
  { label: "View projects you belong to", allowed: true },
  { label: "See tasks assigned to you", allowed: true },
  { label: "Update status on assigned tasks", allowed: true },
  { label: "Comment / log progress on assigned tasks", allowed: true },
  { label: "Create projects or tasks", allowed: false },
  { label: "Assign tasks to others", allowed: false },
];

export default function RolePermissionsCard({ role }) {
  const permissions = role === "admin" ? adminPermissions : memberPermissions;
  const isAdminRole = role === "admin";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: DURATION.enter, ease: easeSmooth }}
      className={`glass-panel p-6 ${
        isAdminRole ? "border-amber-200/60" : "border-cyan-200/50"
      }`}
    >
      <div className="mb-5 flex items-center gap-3">
        {isAdminRole ? (
          <div className="rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 p-2.5 shadow-lg shadow-amber-500/25">
            <Shield className="h-5 w-5 text-white" />
          </div>
        ) : (
          <div className="rounded-2xl bg-gradient-to-br from-cyan-400 to-teal-500 p-2.5 shadow-lg shadow-cyan-500/20">
            <User className="h-5 w-5 text-white" />
          </div>
        )}
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Capabilities</p>
          <RoleBadge role={role} size="sm" />
        </div>
      </div>
      <ul className="space-y-3">
        {permissions.map((p) => (
          <li key={p.label} className="flex items-start gap-3 text-sm">
            {p.allowed ? (
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
            ) : (
              <X className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" />
            )}
            <span className={p.allowed ? "font-medium text-slate-700" : "text-slate-400"}>{p.label}</span>
          </li>
        ))}
      </ul>
    </motion.div>
  );
}
