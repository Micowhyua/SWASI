import { useState } from "react";
import axios from "axios";

export const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";
export const authHeader = (token) => ({ Authorization: `Bearer ${token}` });
export const apiFetch = (method, url, data, token) =>
  axios({ method, url: `${API}${url}`, data, headers: authHeader(token) });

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