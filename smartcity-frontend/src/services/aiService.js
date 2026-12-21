import api from "./api";

export async function sendAiMessage(message, language = "English") {
  const response = await api.post("/api/ai/chat", { message, language });
  return response.data;
}

export async function getAiHistory() {
  const response = await api.get("/api/ai/history");
  return response.data;
}

export async function clearAiHistory() {
  const response = await api.delete("/api/ai/history");
  return response.data;
}

export async function analyzeComplaintWithAi({ title, description, category }) {
  const response = await api.post("/api/ai/analyze-complaint", {
    title,
    description,
    category,
  });
  return response.data;
}

export async function sendPublicAiMessage(message, language = "English") {
  const response = await api.post("/api/public/assistant", { message, language });
  return response.data;
}
