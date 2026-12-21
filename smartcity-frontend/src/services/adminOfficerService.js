
import api from "./api";

// Get all registered field officers
export async function getOfficers() {
  const response = await api.get("/api/admin/officers");
  return response.data;
}

// Register a new field officer
export async function createOfficer(officerData) {
  const response = await api.post(
    "/api/admin/officers",
    officerData
  );
  return response.data;
}

// Toggle officer active/inactive status
export async function toggleOfficerActive(id) {
  const response = await api.patch(`/api/admin/officers/${id}/toggle-active`);
  return response.data;
}
