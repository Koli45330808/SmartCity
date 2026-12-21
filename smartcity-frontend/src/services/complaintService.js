
import api from "./api";

// CITIZEN: CREATE COMPLAINT WITH OPTIONAL IMAGE
export async function createComplaint(complaintData, image = null) {
  const formData = new FormData();

  formData.append(
    "complaint",
    new Blob(
      [JSON.stringify(complaintData)],
      { type: "application/json" }
    )
  );

  if (image) {
    formData.append("image", image);
  }

  const response = await api.post(
    "/api/citizen/complaints",
    formData
  );

  return response.data;
}

// CITIZEN: VIEW MY COMPLAINTS
export async function getMyComplaints() {
  const response = await api.get("/api/citizen/complaints");
  return response.data;
}

export async function getMyComplaintById(id) {
  const complaints = await getMyComplaints();

  if (!Array.isArray(complaints)) {
    throw new Error("Invalid complaints response");
  }

  return complaints.find(
    (complaint) => String(complaint.id) === String(id)
  ) || null;
}

// CITIZEN: CONFIRM OR REJECT COMPLETION
export async function confirmComplaintResolution(id, resolved) {
  const response = await api.post(
    `/api/citizen/complaints/${id}/confirm-resolution`,
    { resolved }
  );

  return response.data;
}
