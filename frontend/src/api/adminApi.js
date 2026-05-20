import api from "./axios";

export const getAdminOverview = () => api.get("/admin/overview");
export const getAllUsers = () => api.get("/admin/users");
export const updateUserRole = (id, role) =>
  api.patch(`/admin/users/${id}/role`, { role });
export const deleteUser = (id) => api.delete(`/admin/users/${id}`);
