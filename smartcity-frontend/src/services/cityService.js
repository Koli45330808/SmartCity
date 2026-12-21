import api from "./api";

export async function getPublicCityStats() {
  const response = await api.get("/api/public/stats");
  return response.data;
}

export async function getDepartments() {
  const response = await api.get("/api/departments");
  return response.data;
}

export async function createDepartment(data) {
  const response = await api.post("/api/admin/departments", data);
  return response.data;
}

export async function toggleDepartment(id) {
  const response = await api.patch(`/api/admin/departments/${id}/toggle`);
  return response.data;
}

export async function getWards() {
  const response = await api.get("/api/wards");
  return response.data;
}

export async function createWard(data) {
  const response = await api.post("/api/admin/wards", data);
  return response.data;
}

export async function toggleWard(id) {
  const response = await api.patch(`/api/admin/wards/${id}/toggle`);
  return response.data;
}

export async function getAdminAnalytics(month = "All") {
  const response = await api.get("/api/admin/analytics", {
    params: { month },
  });
  return response.data;
}
