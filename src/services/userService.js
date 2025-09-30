import api from "../utils/api";

export const getMyProfile = () => api.get("/users/me");
export const updateMyProfile = (data) => api.put("/users/me", data);
export const getUserById = (id) => api.get(`/users/${id}`);
export const updateUserStatus = (id, status) =>
  api.put(`/users/${id}/status`, { status });
