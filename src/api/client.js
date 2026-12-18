import axios from "axios";

const KEY = "rms_token";
export const tokenStore = { get: () => localStorage.getItem(KEY), set: (t) => localStorage.setItem(KEY, t), clear: () => localStorage.removeItem(KEY) };

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || "https://invite.komki.co.tz/api/v1",
  headers: { Accept: "application/json" },
});

http.interceptors.request.use((c) => { const t = tokenStore.get(); if (t) c.headers.Authorization = `Bearer ${t}`; return c; });

let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn; };
http.interceptors.response.use((r) => r, (e) => {
  if (e.response?.status === 401 && !String(e.config?.url).includes("/auth/login")) onUnauthorized();
  return Promise.reject(e);
});

/** Turns the API's {error:{code,message,details}} into one readable sentence. */
export const apiError = (e) => {
  const err = e.response?.data?.error;
  if (e.response?.status === 429) return "Too many attempts. Wait a minute and try again.";
  if (!err) return e.request ? "Cannot reach the server. Check your connection and try again." : "Something went wrong.";
  const d = err.details;
  if (err.code === "VALIDATION_ERROR" && Array.isArray(d)) return d.flatMap((x) => x.messages || []).join(" ");
  if (err.code === "INSUFFICIENT_STOCK" && d?.[0]) return `${err.message} Available: ${d[0].available}.`;
  return err.message;
};
