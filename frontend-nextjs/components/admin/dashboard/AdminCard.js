// components/admin/dashboard/AdminCard.jsx
"use client";
import { motion } from "framer-motion";
import { User, Mail, Phone, Home, Calendar } from "lucide-react";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export function AdminCard({ admin, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.07, ease: [0.22, 1, 0.36, 1] }}
      className="bg-white border border-slate-100 p-6 rounded-[2rem] shadow-sm hover:shadow-xl transition-all duration-300"
    >
      <div className="flex flex-col lg:flex-row gap-6 items-start lg:items-center">
        {/* Avatar */}
        <div className="w-20 h-20 bg-slate-100 rounded-full overflow-hidden flex-shrink-0 border-2 border-slate-200 shadow-inner flex items-center justify-center">
          {admin.photo_profile ? (
            <img
              src={`${API_BASE_URL}/${admin.photo_profile}`}
              className="w-full h-full object-cover"
              alt={admin.name}
            />
          ) : (
            <User size={32} className="text-slate-400" />
          )}
        </div>

        {/* Info Grid */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 w-full">
          {/* Name & Role */}
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-black text-slate-800 text-lg leading-tight">{admin.name}</h3>
              <span className="bg-purple-100 text-purple-700 text-[9px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider">
                {admin.role}
              </span>
            </div>
            <div className="flex items-center gap-2 mt-2">
              <span
                className={`text-[10px] font-black px-2.5 py-1 rounded-lg border uppercase tracking-wider ${
                  admin.onboarding_status === "active"
                    ? "bg-green-100 text-green-600 border-green-200"
                    : "bg-orange-100 text-orange-600 border-orange-200"
                }`}
              >
                {admin.onboarding_status === "active" ? "● Aktif" : "○ Belum Lengkap"}
              </span>
            </div>
          </div>

          {/* Contact */}
          <div className="space-y-1 text-slate-600 text-xs font-semibold">
            <div className="flex items-center gap-2">
              <Mail size={14} className="text-slate-400" />
              <span>{admin.personal_email || admin.email}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone size={14} className="text-slate-400" />
              <span>{admin.personal_phone || "-"}</span>
            </div>
          </div>

          {/* Address & Date */}
          <div className="space-y-1 text-slate-600 text-xs font-semibold">
            <div className="flex items-center gap-2">
              <Home size={14} className="text-slate-400" />
              <span>No. Rumah: {admin.nomor_rumah || "-"}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-400">
              <Calendar size={14} />
              <span>
                Terdaftar:{" "}
                {new Date(admin.created_at).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}