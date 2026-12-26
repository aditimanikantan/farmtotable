// One shared API client: the server address lives here, and the login token
// is attached to every request automatically.
import axios from "axios";
import { jwtDecode } from "jwt-decode";

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:3001",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Returns { userId, userType } for the signed-in user, or null.
// Note: this is only for showing the right pages. The server checks the token for real.
export function getCurrentUser() {
  const token = localStorage.getItem("token");
  if (!token) return null;
  try {
    const { userId, userType, exp } = jwtDecode(token);
    if (exp && exp * 1000 < Date.now()) {
      localStorage.removeItem("token");
      return null;
    }
    return { userId, userType };
  } catch {
    localStorage.removeItem("token");
    return null;
  }
}

export function errorMessage(error, fallback) {
  return error?.response?.data?.error || error?.response?.data?.message || fallback;
}

export default api;
