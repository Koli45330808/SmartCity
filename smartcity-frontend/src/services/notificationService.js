import api from "./api";
import { getCurrentUser } from "./authService";

function getNotificationBasePath() {
  const role = getCurrentUser()?.role;
  if (role === "MUNICIPAL_ADMIN") return "/api/admin/notifications";
  if (role === "FIELD_OFFICER") return "/api/officer/notifications";
  return "/api/citizen/notifications";
}

export async function getMyNotifications() {
  const response = await api.get(getNotificationBasePath());
  return response.data;
}

export async function getUnreadNotificationCount() {
  const response = await api.get(`${getNotificationBasePath()}/unread-count`);
  return response.data;
}

export async function markNotificationRead(id) {
  const response = await api.patch(`${getNotificationBasePath()}/${id}/read`);
  return response.data;
}

export async function markAllNotificationsRead() {
  const response = await api.patch(`${getNotificationBasePath()}/read-all`);
  return response.data;
}
