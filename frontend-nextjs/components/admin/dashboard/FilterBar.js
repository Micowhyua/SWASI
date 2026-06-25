// components/admin/dashboard/FilterBar.jsx
"use client";
import { motion } from "framer-motion";
import { Search, Tag, AlertTriangle } from "lucide-react";

export function FilterBar({
  activeTab,
  searchTerm,
  setSearchTerm,
  filterStatus,
  setFilterStatus,
  filterCategory,
  setFilterCategory,
  filterPriority,
  setFilterPriority,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.45, ease: "easeOut" }}
      className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100 mb-8"
    >
      <div className="flex flex-col md:flex-row gap-4 items-center mb-4">
        {/* Search */}
        <div className="flex-1 w-full relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input
            type="text"
            placeholder={
              activeTab === "reports"
                ? "Cari judul laporan atau nama pengadu..."
                : "Cari nama admin, email atau nomor HP..."
            }
            className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Status filter */}
        <select
          className="w-full md:w-auto bg-slate-50 border border-slate-100 rounded-2xl px-6 py-3 font-bold text-slate-600 outline-none focus:ring-2 focus:ring-blue-500 transition-all cursor-pointer"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          {activeTab === "reports" ? (
            <>
              <option value="all">Semua Status</option>
              <option value="pending">⏳ Pending</option>
              <option value="approved">🔵 Disetujui</option>
              <option value="rejected">🔴 Ditolak</option>
            </>
          ) : (
            <>
              <option value="all">Semua Kondisi</option>
              <option value="active">🟢 Aktif / Selesai</option>
              <option value="incomplete">⏳ Belum Lengkap</option>
            </>
          )}
        </select>
      </div>

      {/* Category & Priority filters (reports only) */}
      {activeTab === "reports" && (
        <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-4">
          {/* Category */}
          <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 uppercase tracking-wider">
            <Tag size={12} /> Kategori:
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { value: "all",           label: "Semua" },
              { value: "lingkungan",    label: "🌿 Lingkungan" },
              { value: "infrastruktur", label: "🚧 Infrastruktur" },
              { value: "ketertiban",    label: "👮 Ketertiban" },
              { value: "darurat",       label: "📄 Administrasi" },
            ].map((opt) => (
              <button
                key={opt.value}
                onClick={() => setFilterCategory(opt.value)}
                className={`text-[10px] font-black px-3 py-1.5 rounded-xl border transition-all ${
                  filterCategory === opt.value
                    ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                    : "bg-slate-50 text-slate-600 border-slate-200 hover:border-blue-300"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="w-full border-t border-slate-100 my-1" />

          {/* Priority */}
          <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 uppercase tracking-wider">
            <AlertTriangle size={12} /> Urgensi:
          </div>
          <div className="flex gap-2">
            {[
              { value: "all",    label: "Semua",     activeClass: "bg-blue-600 text-white border-blue-600 shadow-sm" },
              { value: "low",    label: "🟢 Low",    activeClass: "bg-green-600  text-white border-green-600"  },
              { value: "medium", label: "🟠 Medium", activeClass: "bg-orange-500 text-white border-orange-500" },
              { value: "high",   label: "🔴 High",   activeClass: "bg-red-600    text-white border-red-600"    },
            ].map((opt) => (
              <button
                key={opt.value}
                onClick={() => setFilterPriority(opt.value)}
                className={`text-[10px] font-black px-3 py-1.5 rounded-xl border transition-all ${
                  filterPriority === opt.value
                    ? opt.activeClass
                    : "bg-slate-50 text-slate-600 border-slate-200 hover:border-blue-300"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}