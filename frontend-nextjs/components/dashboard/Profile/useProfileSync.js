"use client";
import { useEffect, useRef } from "react";
import axios from "axios";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

/**
 * useProfileSync
 *
 * Hook polling yang mengecek perubahan profil (terutama foto) setiap `interval` ms.
 * Jika ada perubahan, callback `onUpdate` dipanggil dengan data terbaru.
 *
 * Cara pakai di page.js:
 *
 *   useProfileSync(token, (data) => patchUser({ photo_url: data.photo_url }));
 *
 * @param {string|null} token     - JWT token user
 * @param {function}    onUpdate  - dipanggil dengan { photo_url, name, ... } jika ada perubahan
 * @param {number}      interval  - interval polling dalam ms (default: 5000)
 */
export function useProfileSync(token, onUpdate, interval = 5000) {
  // Simpan photo_url terakhir yang diketahui untuk dibandingkan
  const lastPhotoRef = useRef(null);

  useEffect(() => {
    if (!token) return;

    const poll = async () => {
      try {
        const { data } = await axios.get(`${API}/api/profile/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const newPhoto = data.photo_url ?? null;

        // Bandingkan dengan yang sudah ada — hanya trigger jika benar-benar beda
        if (newPhoto !== lastPhotoRef.current) {
          lastPhotoRef.current = newPhoto;
          onUpdate?.(data);
        }
      } catch {
        // Silent — jangan interrupt UX jika polling gagal sekali
      }
    };

    // Jalankan sekali langsung, lalu tiap `interval`
    poll();
    const id = setInterval(poll, interval);

    return () => clearInterval(id);
  }, [token, interval]); // re-run jika token berubah (login/logout)
}