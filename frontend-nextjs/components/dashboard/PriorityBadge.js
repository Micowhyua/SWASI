// components/dashboard/PriorityBadge.jsx

const PRIORITY_BADGE = {
  low: {
    label: "Low",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dot: "bg-emerald-500",
    glow: "shadow-emerald-100",
  },
  medium: {
    label: "Medium",
    className: "bg-amber-50 text-amber-700 border-amber-200",
    dot: "bg-amber-400",
    glow: "shadow-amber-100",
  },
  high: {
    label: "High",
    className: "bg-red-50 text-red-700 border-red-200",
    dot: "bg-red-500",
    glow: "shadow-red-100",
  },
};

export default function PriorityBadge({ priority }) {
  const cfg = PRIORITY_BADGE[priority] || PRIORITY_BADGE.low;
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[9px] font-black px-2.5 py-0.5 rounded-full border uppercase tracking-widest shadow-sm ${cfg.className} ${cfg.glow}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}