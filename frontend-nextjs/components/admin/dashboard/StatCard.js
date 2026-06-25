// components/admin/dashboard/StatCard.jsx
"use client";
import { motion } from "framer-motion";

export function StatCard({ icon, label, value, color, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      className={`${color} p-6 rounded-[2rem] border border-white shadow-sm transition-transform hover:scale-[1.02]`}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="p-3 bg-white rounded-2xl shadow-sm border border-slate-50">{icon}</div>
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: delay + 0.2 }}
          className="text-3xl font-black text-slate-800 tracking-tighter"
        >
          {value}
        </motion.span>
      </div>
      <p className="text-[11px] font-black text-slate-500 uppercase tracking-[0.1em]">{label}</p>
    </motion.div>
  );
}