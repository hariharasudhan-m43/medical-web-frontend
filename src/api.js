// src/api.js
import axios from "axios";

const api = axios.create({
  baseURL: "https://medical-web-backend-production.up.railway.app",
  timeout: 10000,
});

// Attach token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Global error handling (prevents silent fails)
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (!err.response) {
      console.error("Network error:", err);
      throw err;
    }

    // Unauthorized → logout automatically
    if (err.response.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }

    // Return actual backend message
    throw err.response;
  }
);

export default api;
