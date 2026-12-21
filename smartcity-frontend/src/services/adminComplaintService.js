
import api from "./api";

// Get all complaints
export async function getAllAdminComplaints() {
  const response = await api.get("/api/admin/complaints");
  return response.data;
}

// Verify complaint
export async function verifyAdminComplaint(id) {
  const response = await api.patch(
    `/api/admin/complaints/${id}/verify`
  );
  return response.data;
}

// Reject original complaint
export async function rejectAdminComplaint(id, reason) {
  const response = await api.patch(
    `/api/admin/complaints/${id}/reject`,
    { reason }
  );
  return response.data;
}

// Assign field officer
export async function assignAdminComplaint(id, officerId) {
  const response = await api.patch(
    `/api/admin/complaints/${id}/assign/${officerId}`
  );
  return response.data;
}

// Approve officer completion
export async function approveAdminCompletion(id) {
  const response = await api.patch(
    `/api/admin/complaints/${id}/approve-completion`
  );
  return response.data;
}

// Reject officer completion
export async function rejectAdminCompletion(id, reason) {
  const response = await api.patch(
    `/api/admin/complaints/${id}/reject-completion`,
    { reason }
  );
  return response.data;
}

// Resubmit reopened complaint to the previously assigned officer
export async function resubmitAdminComplaint(id, notes) {
  const response = await api.patch(
    `/api/admin/complaints/${id}/resubmit`,
    { notes }
  );
  return response.data;
}
