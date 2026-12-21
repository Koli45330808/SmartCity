
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8080",
});

api.interceptors.request.use((config) => {
  const isPublicAuthRequest =
    config.url?.includes("/api/auth/register") ||
    config.url?.includes("/api/auth/login");

  if (!isPublicAuthRequest) {
    const token = sessionStorage.getItem("smartcity_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }

  return config;
});

export default api;
