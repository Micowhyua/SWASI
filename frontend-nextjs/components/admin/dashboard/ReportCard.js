// components/admin/dashboard/ReportCard.jsx
"use client";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import {
  User,
  MapPin,
  Map,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { MediaCarousel } from "./MediaCaraousel.js";
import { StatusBadge, CategoryBadge, PriorityBadge } from "./Badges";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const LeafletMiniMap = dynamic(() => import("../../Leafletminimap.js"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-slate-100 animate-pulse flex items-center justify-center text-slate-400 text-xs font-bold">
      Memuat peta...
    </div>
  ),
});

function parseMediaFiles(media_url) {
  try {
    if (!media_url) return [];
    const parsed = typeof media_url === "string" ? JSON.parse(media_url) : media_url;
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function ReportCard({ report, index, onShowMap, onUpdateStatus }) {
  const mediaFiles = parseMediaFiles(report.media_url);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
      className="bg-white border border-slate-100 rounded-[2rem] shadow-sm hover:shadow-xl hover:translate-y-[-2px] transition-all duration-300 group overflow-hidden"
    >
      <div className="flex flex-col md:flex-row gap-6 p-5">
        <MediaCarousel mediaFiles={mediaFiles} />

        <div className="flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <StatusBadge status={report.status} />
              <span className="text-[11px] font-black text-slate-300 tracking-widest uppercase">
                {new Date(report.created_at).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </span>
            </div>

            <h3 className="font-black text-slate-800 text-xl leading-tight group-hover:text-blue-600 transition-colors">
              {report.title}
            </h3>

            <div className="flex items-center gap-2 flex-wrap mt-2">
              {report.category && <CategoryBadge category={report.category} />}
              {report.priority && <PriorityBadge priority={report.priority} />}
            </div>

            <p className="text-sm text-slate-500 line-clamp-2 mt-2 leading-relaxed font-medium">
              {report.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 mt-4">
            <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100">
              <User size={14} className="text-blue-500" />
              <span className="text-xs font-bold text-slate-700">
                {report.is_anonymous ? "Pelapor Anonim" : report.user_name}
              </span>
            </div>

            {report.latitude && report.longitude ? (
              <button
                onClick={() => onShowMap(report)}
                className="flex items-center gap-2 bg-blue-50 hover:bg-blue-100 border border-blue-100 px-3 py-1.5 rounded-xl transition group/map"
              >
                <MapPin size={14} className="text-blue-500" />
                <span className="text-xs font-bold text-blue-600 group-hover/map:underline">Lihat Peta</span>
              </button>
            ) : (
              <div className="flex items-center gap-2 text-slate-400">
                <MapPin size={14} />
                <span className="text-xs font-bold">{report.location || "Lokasi tidak spesifik"}</span>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-row md:flex-col justify-center gap-2 border-t md:border-t-0 md:border-l border-slate-100 pt-5 md:pt-0 md:pl-6 min-w-[160px]">
          {report.status === "pending" && (
            <>
              <button
                onClick={() => onUpdateStatus(report.id, "approved")}
                className="flex-1 bg-blue-600 text-white px-5 py-3 rounded-2xl text-[11px] font-black hover:bg-blue-700 transition shadow-lg shadow-blue-100 active:scale-95"
              >
                SETUJUI
              </button>
              <button
                onClick={() => onUpdateStatus(report.id, "rejected")}
                className="flex-1 bg-white text-red-500 border border-red-100 px-5 py-3 rounded-2xl text-[11px] font-black hover:bg-red-50 transition active:scale-95"
              >
                TOLAK
              </button>
            </>
          )}
          {report.status === "approved" && (
            <div className="flex items-center justify-center gap-2 text-blue-600 font-black text-[11px] py-3">
              <CheckCircle size={16} /> DISETUJUI
            </div>
          )}
          {report.status === "rejected" && (
            <div className="flex items-center justify-center gap-2 text-red-400 font-black text-[11px] py-3">
              <XCircle size={16} /> DITOLAK
            </div>
          )}
        </div>
      </div>

      {/* Mini Map Strip */}
      {report.latitude && report.longitude && (
        <div
          className="border-t border-slate-100 cursor-pointer relative"
          style={{ height: "160px" }}
          onClick={() => onShowMap(report)}
          title="Klik untuk peta penuh"
        >
          <LeafletMiniMap
            latitude={parseFloat(report.latitude)}
            longitude={parseFloat(report.longitude)}
            interactive={false}
          />
          <div className="absolute inset-0 bg-transparent hover:bg-blue-600/5 transition flex items-end justify-end p-3 pointer-events-none">
            <span className="bg-white/90 backdrop-blur-sm text-blue-600 text-[10px] font-black px-3 py-1.5 rounded-xl shadow-sm border border-blue-100 flex items-center gap-1">
              <Map size={10} /> Klik untuk peta penuh
            </span>
          </div>
        </div>
      )}
    </motion.div>
  );
}