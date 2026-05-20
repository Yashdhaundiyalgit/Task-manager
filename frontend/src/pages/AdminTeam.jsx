import { useEffect, useState } from "react";
import { getAllUsers, updateUserRole, deleteUser } from "../api/adminApi";
import LoadingSpinner from "../components/LoadingSpinner";
import PageHeader from "../components/PageHeader";
import RoleBadge from "../components/RoleBadge";
import toast from "react-hot-toast";
import { Trash2, Shield } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { DURATION, easeSmooth } from "../motion/config";

export default function AdminTeam() {
  const { user: currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      const { data } = await getAllUsers();
      setUsers(data.users);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRoleChange = async (id, newRole) => {
    if (
      newRole === "admin" &&
      currentUser?.role === "admin" &&
      id !== currentUser.id
    ) {
      const ok = window.confirm(
        "Only 1 admin is allowed. This member will become Admin and you will become a Member. Continue?"
      );
      if (!ok) {
        fetchUsers();
        return;
      }
    }

    try {
      const { data } = await updateUserRole(id, newRole);

      if (data.transferred) {
        toast.success(data.message);
        logout();
        navigate("/login");
        return;
      }

      setUsers((prev) => prev.map((u) => (u.id === id ? data.user : u)));
      toast.success(`Role updated to ${newRole}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update role");
      fetchUsers();
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this user permanently?")) return;
    try {
      await deleteUser(id);
      setUsers((prev) => prev.filter((u) => u.id !== id));
      toast.success("User deleted");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete user");
    }
  };

  if (loading) return <LoadingSpinner message="Loading team..." />;

  return (
    <div className="space-y-10">
      <PageHeader
        title="Team management"
        subtitle="One active admin at a time. Promote a member to transfer admin, or manage accounts below."
      />

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: DURATION.enter, ease: easeSmooth }}
        className="glass-panel border-amber-200/60 bg-gradient-to-r from-amber-50/90 to-white p-6"
      >
        <div className="flex items-start gap-3">
          <div className="rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 p-3 shadow-lg shadow-amber-500/20">
            <Shield className="h-6 w-6 text-white" />
          </div>
          <p className="text-sm leading-relaxed text-amber-900/90">
            Only one admin may exist. To pass admin to someone else, promote them from the table—
            you&apos;ll become a member after confirming.
          </p>
        </div>
      </motion.div>

      <div className="glass-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-sm">
            <thead>
              <tr className="border-b border-amber-100 bg-amber-50/60 text-left text-xs font-bold uppercase tracking-wider text-amber-900/80">
                <th className="px-5 py-4">Name</th>
                <th className="px-5 py-4">Email</th>
                <th className="px-5 py-4">Role</th>
                <th className="px-5 py-4">Projects</th>
                <th className="px-5 py-4">Assigned tasks</th>
                <th className="px-5 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u, i) => (
                <motion.tr
                  key={u.id}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: Math.min(i * 0.04, 0.28),
                    duration: DURATION.micro,
                    ease: easeSmooth,
                  }}
                  className="interactive-row hover:bg-slate-50/80"
                >
                <td className="px-5 py-3.5 font-semibold text-slate-900">
                  {u.name}
                  {u.id === currentUser?.id && (
                    <span className="ml-2 text-xs text-slate-400">(you)</span>
                  )}
                </td>
                <td className="px-5 py-3.5 text-slate-600">{u.email}</td>
                <td className="px-5 py-3.5">
                  <RoleBadge role={u.role} />
                </td>
                <td className="px-5 py-3.5 tabular-nums text-slate-600">
                  {u._count?.createdProjects ?? 0}
                </td>
                <td className="px-5 py-3.5 tabular-nums text-slate-600">
                  {u._count?.taskAssignments ?? 0}
                </td>
                <td className="px-5 py-3.5">
                  {u.id !== currentUser?.id ? (
                    <div className="flex items-center gap-2">
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u.id, e.target.value)}
                        className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-medium shadow-sm outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200/80"
                      >
                        <option value="member">Member</option>
                        {u.role !== "admin" && (
                          <option value="admin">Admin (transfer)</option>
                        )}
                      </select>
                      <button
                        type="button"
                        onClick={() => handleDelete(u.id)}
                        className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        title="Delete user"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400">—</span>
                  )}
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
        </div>
      </div>
    </div>
  );
}
