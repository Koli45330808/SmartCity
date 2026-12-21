
import api from "./api";

// Send an announcement to all active citizens
export async function sendCityAnnouncement(announcementData) {
  const response = await api.post(
    "/api/admin/announcements",
    announcementData
  );

  return response.data;
}
