import { PRIORITY_CONFIG } from "./constants";

export const SectionLabel = ({ icon: Icon, label }) => (
  <div className="flex items-center gap-2 mb-3">
    <div className="w-6 h-6 rounded-lg bg-indigo-600 flex items-center justify-center">
      <Icon size={13} className="text-white" strokeWidth={2.5} />
    </div>
    <span className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-500">
      {label}
    </span>
  </div>
);

export const PriorityBadge = ({ priority }) => {
  const cfg = PRIORITY_CONFIG[priority];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black ${cfg.badgeBg} ${cfg.badgeText}`}
    >
      <span>{cfg.emoji}</span>
      {cfg.label} Priority
    </span>
  );
};