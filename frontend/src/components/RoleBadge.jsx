import { Shield, User } from "lucide-react";

export default function RoleBadge({ role, size = "sm" }) {
  const isAdmin = role === "admin";

  const sizes = {
    sm: "px-2.5 py-0.5 text-xs gap-1.5",
    md: "px-3.5 py-1 text-sm gap-2",
  };

  if (isAdmin) {
    return (
      <span
        className={`inline-flex items-center rounded-full bg-gradient-to-r from-amber-500/15 to-orange-500/10 font-bold text-amber-800 ring-1 ring-amber-400/40 ${sizes[size]}`}
      >
        <Shield className="h-3.5 w-3.5 text-amber-600" />
        Admin
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center rounded-full bg-gradient-to-r from-cyan-500/10 to-teal-500/10 font-semibold text-teal-900 ring-1 ring-cyan-300/50 ${sizes[size]}`}
    >
      <User className="h-3.5 w-3.5 text-teal-600" />
      Member
    </span>
  );
}
