const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

async function request(path, options = {}) {
  const url = `${API_BASE_URL}${path}`;
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const isJson = response.headers
    .get("content-type")
    ?.includes("application/json");
  const payload = isJson ? await response.json() : null;

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    if (payload?.detail) {
      if (Array.isArray(payload.detail)) {
        message = payload.detail
          .map((err) => `${err.loc?.slice(1).join(".") || "field"}: ${err.msg}`)
          .join("; ");
      } else if (typeof payload.detail === "string") {
        message = payload.detail;
      }
    }
    throw new Error(message);
  }

  return payload;
}

export const api = {
  baseUrl: API_BASE_URL,
  checkHealth: () => request("/api/v1/health"),
  getModelInfo: () => request("/api/v1/model-info"),
  getDashboard: () => request("/api/v1/dashboard"),
  getAnalytics: () => request("/api/v1/analytics"),
  predictChurn: (data) =>
    request("/api/v1/predict", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};
