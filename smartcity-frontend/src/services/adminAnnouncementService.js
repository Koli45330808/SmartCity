
import api from "./api";

// Send announcement to all active citizens
export async function sendCityAnnouncement(title, message, category) {
  const response = await api.post("/api/admin/announcements", {
    title,
    message,
    category,
  });

  return response.data;
}
