// ─── components/create/config.js ─────────────────────────────────────────────

export const PRIORITY_CONFIG = {
  low: {
    label: "Low",
    emoji: "🟢",
    activeColor: "#22c55e",
    textColor: "#15803d",
    bgColor: "#dcfce7",
  },
  medium: {
    label: "Medium",
    emoji: "🟠",
    activeColor: "#f97316",
    textColor: "#ea580c",
    bgColor: "#fff7ed",
  },
  high: {
    label: "High",
    emoji: "🔴",
    activeColor: "#ef4444",
    textColor: "#dc2626",
    bgColor: "#fef2f2",
  },
};

export const CATEGORY_OPTIONS = [
  { value: "darurat",      label: "🚨 Darurat" },
  { value: "lingkungan",   label: "🌿 Lingkungan" },
  { value: "ketertiban",   label: "👮 Ketertiban" },
  { value: "administrasi", label: "📄 Administrasi" },
];

export const DEFAULT_COORDS = { lat: -6.2, lng: 106.816666 };

export const MEDIA_ALL    = ["images", "videos"];
export const MEDIA_IMAGES = ["images"];
export const MEDIA_VIDEOS = ["videos"];