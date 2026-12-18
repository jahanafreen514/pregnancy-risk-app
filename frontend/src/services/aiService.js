import { apiUrl } from "../config/runtime";
import { getToken, refreshAccessToken } from "./authService";

async function authorizedFetch(path, options = {}) {
  const buildHeaders = (token) => {
    const base = { ...(options.headers || {}) };
    if (token) base.Authorization = `Bearer ${token}`;
    return base;
  };

  let token = getToken();
  let response = await fetch(apiUrl(path), {
    ...options,
    headers: buildHeaders(token),
  });

  if (response.status === 401) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      response = await fetch(apiUrl(path), {
        ...options,
        headers: buildHeaders(refreshed),
      });
    }
  }

  return response;
}

export async function explainMedicalDocument(file) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await authorizedFetch("/ai/explain-document", {
    method: "POST",
    body: formData,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.detail || "Could not explain this document. Please try again.");
  }
  return data;
}

export async function listExplainedDocuments() {
  const response = await authorizedFetch("/ai/documents", { method: "GET" });
  const data = await response.json().catch(() => []);
  if (!response.ok) {
    throw new Error(data.detail || "Could not load your document history.");
  }
  return Array.isArray(data) ? data : [];
}

export async function deleteExplainedDocument(docId) {
  const response = await authorizedFetch(`/ai/documents/${docId}`, {
    method: "DELETE",
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.detail || "Could not delete this explanation.");
  }
  return data;
}

export async function sendChatMessage(message, sessionId = "default", pregnancyWeek = null) {
  const payload = {
    message,
    session_id: sessionId,
  };
  if (pregnancyWeek && Number(pregnancyWeek) >= 1 && Number(pregnancyWeek) <= 42) {
    payload.pregnancy_week = Number(pregnancyWeek);
  }

  const response = await authorizedFetch("/ai/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.detail || "GlowCare AI Assistant could not respond right now.");
  }
  return data;
}

export async function getChatHistory(sessionId = "default") {
  const response = await authorizedFetch(
    `/ai/chat/history?session_id=${encodeURIComponent(sessionId)}`,
    { method: "GET" }
  );
  const data = await response.json().catch(() => []);
  if (!response.ok) {
    throw new Error(data.detail || "Could not load conversation history.");
  }
  return Array.isArray(data) ? data : [];
}

export async function clearChatHistory(sessionId = "default") {
  const response = await authorizedFetch(
    `/ai/chat/history?session_id=${encodeURIComponent(sessionId)}`,
    { method: "DELETE" }
  );
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.detail || "Could not clear conversation history.");
  }
  return data;
}
