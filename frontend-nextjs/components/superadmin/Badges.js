export function OnboardingBadge({ isComplete }) {
  if (isComplete) {
    return (
      <span className="inline-flex items-center gap-1.5 bg-green-50 border border-green-200 px-2.5 py-1 rounded-full text-[11px] font-bold text-green-700 uppercase tracking-tight">
        <span className="w-1.5 h-1.5 rounded-full bg-green-500" /> Lengkap
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full text-[11px] font-bold text-amber-600 uppercase tracking-tight">
      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" /> Belum Lengkap
    </span>
  );
}

export function ReportStatusBadge({ status }) {
  const map = {
    pending:  { label: "Pending",   cls: "bg-amber-50 text-amber-700 border-amber-200" },
    approved: { label: "Disetujui", cls: "bg-green-50 text-green-700 border-green-200" },
    rejected: { label: "Ditolak",   cls: "bg-red-50 text-red-700 border-red-200" },
  };
  const s = map[status] || { label: status, cls: "bg-slate-50 text-slate-700 border-slate-200" };
  return (
    <span className={`inline-block border px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase ${s.cls}`}>
      {s.label}
    </span>
  );
}