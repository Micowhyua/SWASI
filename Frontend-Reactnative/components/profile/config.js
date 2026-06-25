// ─── Config & Shared Utilities ────────────────────────────────────────────────
import axios from "axios";
import { useState } from "react";

export const API = process.env.EXPO_PUBLIC_API_URL ?? "http://172.20.10.2:5000";
export const BASE_URL = API.replace(/\/$/, "");

export const authHeader = (token) => ({ Authorization: `Bearer ${token}` });

export const apiFetch = (method, url, data, token) =>
  axios({ method, url: `${API}${url}`, data, headers: authHeader(token) });

export const fixPhotoUrl = (url, bustCache = false) => {
  if (!url) return null;
  let fixed = url;
  if (url.startsWith("/")) {
    fixed = `${BASE_URL}${url}`;
  } else if (/^https?:\/\/(localhost|127\.0\.0\.1)/.test(url)) {
    const baseHost = BASE_URL.replace(/^(https?:\/\/[^/]+).*/, "$1");
    fixed = url.replace(/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/, baseHost);
  }
  if (bustCache) {
    const sep = fixed.includes("?") ? "&" : "?";
    fixed = `${fixed}${sep}t=${Date.now()}`;
  }
  return fixed;
};

// ─── Hook: Async Action ───────────────────────────────────────────────────────
export function useAsyncAction() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const run = async (fn) => {
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const msg = await fn();
      if (msg) setSuccess(msg);
    } catch (err) {
      setError(err.response?.data?.message ?? "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  };

  return { loading, error, success, run, setError, setSuccess };
}

// ─── Colors ───────────────────────────────────────────────────────────────────
export const C = {
  bg:       "#f8fafc",
  white:    "#ffffff",
  slate50:  "#f8fafc",
  slate100: "#f1f5f9",
  slate200: "#e2e8f0",
  slate400: "#94a3b8",
  slate500: "#64748b",
  slate600: "#475569",
  slate700: "#334155",
  slate800: "#1e293b",
  slate900: "#0f172a",
  blue600:  "#2563eb",
  blue50:   "#eff6ff",
  blue700:  "#1d4ed8",
  emerald:  "#059669",
  emBg:     "#ecfdf5",
  red:      "#ef4444",
  redBg:    "#fef2f2",
};