import api from "./axios";

export const getProjects = () => api.get("/projects");
export const getProject = (id) => api.get(`/projects/${id}`);
export const getProjectAssignees = (projectId) =>
  api.get("/projects/assignment-users", { params: { projectId } });
export const createProject = (data) => api.post("/projects", data);
export const updateProject = (id, data) => api.put(`/projects/${id}`, data);
export const deleteProject = (id) => api.delete(`/projects/${id}`);
export const getUsersForMembers = () => api.get("/projects/users/list");
