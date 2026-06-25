// components/admin/dashboard/Badges.jsx
import { FileText } from "lucide-react";

const PRIORITY_CONFIG = {
  low:    { label: "Low",    className: "bg-green-100 text-green-700 border-green-200",    dot: "bg-green-500"  },
  medium: { label: "Medium", className: "bg-orange-100 text-orange-600 border-orange-200", dot: "bg-orange-400" },
  high:   { label: "High",   className: "bg-red-100 text-red-700 border-red-200",           dot: "bg-red-500"    },
};

const CATEGORY_CONFIG = {
  lingkungan:    { label: "🌿 Lingkungan",    className: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  infrastruktur: { label: "🚧 Infrastruktur", className: "bg-blue-50 text-blue-700 border-blue-200"          },
  ketertiban:    { label: "👮 Ketertiban",    className: "bg-purple-50 text-purple-700 border-purple-200"    },
  darurat:       { label: "📄 Administrasi",  className: "bg-yellow-50 text-yellow-700 border-yellow-200"    },
};

export function PriorityBadge({ priority }) {
  const cfg = PRIORITY_CONFIG[priority] || PRIORITY_CONFIG.low;
  return (
    <span className={`inline-flex items-center gap-1 text-[9px] font-black px-2.5 py-1 rounded-lg border uppercase tracking-wider ${cfg.className}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}

export function CategoryBadge({ category }) {
  const cfg = CATEGORY_CONFIG[category] || { label: category, className: "bg-slate-100 text-slate-600 border-slate-200" };
  return (
    <span className={`inline-flex items-center gap-1 text-[9px] font-black px-2.5 py-1 rounded-lg border uppercase tracking-wider ${cfg.className}`}>
      {cfg.label}
    </span>
  );
}

export function StatusBadge({ status }) {
  const styles = {
    pending:  "bg-orange-100 text-orange-600 border-orange-200",
    approved: "bg-blue-100 text-blue-600 border-blue-200",
    rejected: "bg-red-100 text-red-600 border-red-200",
  };
  return (
    <span className={`text-[10px] font-black px-3 py-1.5 rounded-xl border uppercase tracking-widest ${styles[status] || "bg-slate-100 text-slate-500 border-slate-200"}`}>
      {status}
    </span>
  );
}

export function NoMedia() {
  return (
    <div className="w-full md:w-48 h-36 bg-slate-100 rounded-[1.5rem] flex-shrink-0 flex flex-col items-center justify-center text-slate-300 border border-slate-200">
      <FileText size={28} strokeWidth={1.5} />
      <span className="text-[9px] font-black mt-2 uppercase tracking-tighter">Tidak ada media</span>
    </div>
  );
}