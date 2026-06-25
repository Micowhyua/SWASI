export const PRIORITY_CONFIG = {
  low: {
    label: "Low",
    emoji: "🟢",
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    activeBg: "bg-emerald-500",
    activeText: "text-white",
    inactiveText: "text-emerald-600",
    badgeBg: "bg-emerald-100",
    badgeText: "text-emerald-700",
    dot: "bg-emerald-400",
    ring: "ring-emerald-200",
    shadow: "shadow-emerald-100",
  },
  medium: {
    label: "Medium",
    emoji: "🟠",
    bg: "bg-orange-50",
    border: "border-orange-200",
    activeBg: "bg-orange-500",
    activeText: "text-white",
    inactiveText: "text-orange-600",
    badgeBg: "bg-orange-100",
    badgeText: "text-orange-700",
    dot: "bg-orange-400",
    ring: "ring-orange-200",
    shadow: "shadow-orange-100",
  },
  high: {
    label: "High",
    emoji: "🔴",
    bg: "bg-red-50",
    border: "border-red-200",
    activeBg: "bg-red-500",
    activeText: "text-white",
    inactiveText: "text-red-600",
    badgeBg: "bg-red-100",
    badgeText: "text-red-700",
    dot: "bg-red-400",
    ring: "ring-red-200",
    shadow: "shadow-red-100",
  },
};

export const DEFAULT_CENTER = { lat: -6.2, lng: 106.816666 };

export const CATEGORIES = [
  { value: "lingkungan", label: "🌿 Lingkungan" },
  { value: "infrastruktur", label: "🚧 Infrastruktur" },
  { value: "ketertiban", label: "👮 Ketertiban" },
  { value: "darurat", label: "📄 Administrasi" },
];