
import api from "./api";

// Get jobs assigned to logged-in officer
export async function getMyOfficerJobs() {
  const response = await api.get("/api/officer/complaints");
  return response.data;
}

// Get one job from the assigned jobs
export async function getOfficerJobById(id) {
  const response = await api.get("/api/officer/complaints");
  return response.data.find((job) => String(job.id) === String(id)) || null;
}

// Start a job
export async function startOfficerJob(id) {
  const response = await api.patch(`/api/officer/complaints/${id}/start`);
  return response.data;
}

// Submit completion photo and notes
export async function submitOfficerCompletion(id, image, notes) {
  const formData = new FormData();
  formData.append("image", image);
  formData.append("notes", notes);

  const response = await api.post(
    `/api/officer/complaints/${id}/completion`,
    formData
  );

  return response.data;
}
