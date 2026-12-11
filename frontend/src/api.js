// src/api.js — talks to the FastAPI backend
const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
const TOKEN_KEY = "fitgenai_token";

// Remember me ON  -> localStorage (stays signed in after closing the browser)
// Remember me OFF -> sessionStorage (signed out when the tab closes)
export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY),
  set: (token, remember = true) => {
    tokenStore.clear();
    (remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, token);
  },
  clear: () => {
    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
  },
};

async function request(path, { method = "GET", body, auth = false } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth) {
    const token = tokenStore.get();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Cannot reach the server. Make sure the backend is running on port 8000.");
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detail = Array.isArray(data.detail)
      ? data.detail.map((e) => e.msg.replace(/^Value error, /, "")).join(" ")
      : data.detail;
    const err = new Error(detail || "Something went wrong. Please try again.");
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  register: (full_name, email, password) =>
    request("/auth/register", { method: "POST", body: { full_name, email, password } }),

  async login(email, password, remember_me = true) {
    const data = await request("/auth/login", {
      method: "POST",
      body: { email, password, remember_me },
    });
    tokenStore.set(data.access_token, remember_me);
    return data.user;
  },

  forgotPassword: (email) =>
    request("/auth/forgot-password", { method: "POST", body: { email } }),

  resetPassword: (token, password) =>
    request("/auth/reset-password", { method: "POST", body: { token, password } }),

  getProfile: () => request("/profile", { auth: true }),

  saveProfile: (profile) =>
    request("/profile", { method: "PUT", body: profile, auth: true }),

  getOccupancy: () => request("/occupancy", { auth: true }),

  checkInToGym: () => request("/occupancy/check-in", { method: "POST", auth: true }),

  checkOutOfGym: () => request("/occupancy/check-out", { method: "POST", auth: true }),

  me: () => request("/auth/me", { auth: true }).then((d) => d.user),

  logout: () => tokenStore.clear(),
};
