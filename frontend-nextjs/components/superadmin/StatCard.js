import { motion } from "framer-motion";

export default function StatCard({ icon, label, value, color, iconColor, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay, ease: "easeOut" }}
      whileHover={{ y: -3, boxShadow: "0 8px 30px rgba(0,0,0,0.08)" }}
      className={`${color} rounded-2xl p-6 flex flex-col gap-4 border border-white shadow-sm cursor-default`}
    >
      <div className={`w-12 h-12 rounded-xl bg-white flex items-center justify-center shadow-sm ${iconColor}`}>
        {icon}
      </div>
      <div>
        <div className="text-3xl font-black text-slate-800 tracking-tight">{value}</div>
        <div className="text-xs font-bold text-slate-500 mt-1 uppercase tracking-wide">{label}</div>
      </div>
    </motion.div>
  );
}