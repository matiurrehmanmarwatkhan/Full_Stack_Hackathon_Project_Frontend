import axios from "axios";

// Get the backend URL from environment variables, trim whitespace, or default to localhost:2000
const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:2000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

export default api;
