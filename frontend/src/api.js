// src/api.js
import axios from "axios";

export const API_BASE = "http://localhost:5000/api"; // Update if different

const api = axios.create({
  baseURL: API_BASE, // Update if different
  withCredentials: true,
});

// Attach JWT token to Authorization header for every request
api.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch (_) {
    // ignore localStorage access errors
  }
  return config;
});

export default api;
