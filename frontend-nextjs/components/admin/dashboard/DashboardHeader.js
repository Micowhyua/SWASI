// components/admin/dashboard/DashboardHeader.jsx
"use client";
import { motion } from "framer-motion";
import { BarChart2 } from "lucide-react";

export function DashboardHeader({ activeTab, user, reportStats, adminStats, onOpenChart }) {
  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10"
    >
      <div>
        <h1 className="text-4xl font-black text-slate-800 tracking-tight">
          {activeTab === "reports" ? "Manajemen Aduan" : "Kelola Akun Admin"}
        </h1>
        <p className="text-slate-500 font-medium mt-1">
          Selamat datang,{" "}
          <span className="text-blue-600 font-bold">{user?.name}</span>.{" "}
          {activeTab === "reports"
            ? `Ada ${reportStats.pending} aduan perlu respon.`
            : `Terdaftar ${adminStats.total} total akun internal.`}
        </p>
      </div>

      {activeTab === "reports" && (
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={onOpenChart}
          className="w-full md:w-auto flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-2xl text-xs font-black shadow-lg shadow-blue-100 transition active:scale-95"
        >
          <BarChart2 size={16} />
          LIHAT GRAFIK ANALISIS
        </motion.button>
      )}
    </motion.header>
  );
}