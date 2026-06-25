// components/dashboard/ReportCard.jsx
"use client";

import dynamic from "next/dynamic";
import {
  Heart, MessageCircle, Bookmark, BookmarkCheck,
  CheckCircle, Clock, XCircle, Eye, MapPin,
} from "lucide-react";
import PriorityBadge from "./PriorityBadge";
import MediaCarousel from "./MediaCarousel";
import parseMediaFiles from "../../hooks/parseMediaFiles.js";

const LeafletMiniMap = dynamic(
  () => import("../Leafletminimap.js"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full bg-indigo-50/50 animate-pulse rounded-2xl" />
    ),
  }
);

const STATUS_CONFIG = {
  pending: {
    icon: Clock,
    label: "Menunggu",
    className: "text-amber-600 bg-amber-50 border border-amber-100",
  },
  approved: {
    icon: CheckCircle,
    label: "Disetujui",
    className: "text-emerald-600 bg-emerald-50 border border-emerald-100",
  },
  rejected: {
    icon: XCircle,
    label: "Ditolak",
    className: "text-red-500 bg-red-50 border border-red-100",
  },
};

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status];
  if (!cfg) return null;
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1 text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest ${cfg.className}`}>
      <Icon size={10} />
      {cfg.label}
    </span>
  );
}

export default function ReportCard({ report, onLike, onFavorite, onOpenDiscussion }) {
  const mediaFiles = parseMediaFiles(report.media_url);
  const avatarLetter = report.is_anonymous ? "A" : report.user_name?.charAt(0)?.toUpperCase() || "U";

  const dateStr = new Date(report.created_at).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <article className="px-5 py-5 hover:bg-indigo-50/20 transition-colors duration-200 border-b border-gray-100 last:border-b-0 group">
      <div className="flex gap-3.5">

        {/* Avatar */}
        {/* Avatar */}
<div className="flex-shrink-0">
  <div className={`w-10 h-10 rounded-2xl overflow-hidden flex items-center justify-center font-black text-sm shadow-sm transition-transform duration-200 group-hover:scale-105
    ${report.is_anonymous
      ? "bg-gray-100 text-gray-500"
      : "bg-gradient-to-br from-indigo-400 to-indigo-600 text-white shadow-indigo-200"
    }`}>
    {!report.is_anonymous && report.user_photo_url ? (
      <img
        src={report.user_photo_url}
        alt={report.user_name}
        className="w-full h-full object-cover"
      />
    ) : (
      avatarLetter
    )}
  </div>
</div>

        <div className="flex-1 min-w-0">

          {/* Header row */}
          <div className="flex items-center gap-2 flex-wrap mb-1.5">
            <span className="font-bold text-gray-900 text-sm">
              {report.is_anonymous ? "Anonim" : report.user_name}
            </span>
            <span className="text-[11px] text-gray-400">·</span>
            <span className="text-[11px] text-gray-400">{dateStr}</span>
            <div className="ml-auto">
              <StatusBadge status={report.status} />
            </div>
          </div>

          {/* Tags row */}
                <div className="flex items-center gap-2 flex-wrap mb-2.5">
          <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
            {report.category}
          </span>
          {report.priority && <PriorityBadge priority={report.priority} />}
        </div>

        {/* Title - TAMBAHKAN INI */}
        {report.title && (
          <h3 className="font-bold text-gray-900 text-sm leading-snug mb-1.5">
            {report.title}
          </h3>
        )}


          {/* Description */}
          <p className="text-gray-700 text-sm leading-relaxed mb-3">
            {report.description}
          </p>

          {/* Media */}
          {mediaFiles.length > 0 && (
            <div className="mb-3">
              <MediaCarousel mediaFiles={mediaFiles} reportId={report.id} />
            </div>
          )}

          {/* Map */}
          {report.latitude && report.longitude && (
            <div className="mb-3 rounded-2xl overflow-hidden border border-gray-100 h-44 relative shadow-sm bg-slate-50 group-hover:border-indigo-100 transition-colors">
              <LeafletMiniMap
                latitude={parseFloat(report.latitude)}
                longitude={parseFloat(report.longitude)}
              />
              <div className="absolute bottom-2 left-2 right-2 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-gray-100 shadow-sm z-[1000]">
                <p className="text-[10px] font-bold text-gray-700 truncate flex items-center gap-1.5">
                  <MapPin size={10} className="text-indigo-500 flex-shrink-0" />
                  {report.location || "Lokasi Kejadian"}
                </p>
              </div>
            </div>
          )}

          {/* Action bar */}
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-1">

              {/* Like */}
              {report.status !== "rejected" && (
                <button
                  onClick={(e) => onLike(e, report.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-150 active:scale-90
                    ${report.is_liked
                      ? "text-red-500 bg-red-50"
                      : "text-gray-400 hover:text-red-500 hover:bg-red-50"
                    }`}
                >
                  <Heart size={15} fill={report.is_liked ? "currentColor" : "none"} />
                  {report.likes_count || 0}
                </button>
              )}

              {/* Diskusi */}
              <button
                onClick={(e) => { e.stopPropagation(); onOpenDiscussion(report); }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all duration-150 active:scale-90"
              >
                <MessageCircle size={15} />
                Diskusi
              </button>

              {/* Simpan */}
              {report.status !== "rejected" && (
                <button
                  onClick={(e) => onFavorite(e, report.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-150 active:scale-90
                    ${report.is_favorited
                      ? "text-amber-500 bg-amber-50"
                      : "text-gray-400 hover:text-amber-500 hover:bg-amber-50"
                    }`}
                >
                  {report.is_favorited
                    ? <BookmarkCheck size={15} fill="currentColor" />
                    : <Bookmark size={15} />}
                  {report.is_favorited ? "Tersimpan" : "Simpan"}
                </button>
              )}
            </div>

            {/* Views */}
            <div className="flex items-center gap-1.5 text-gray-400">
              <Eye size={13} />
              <span className="text-[10px] font-semibold tabular-nums">
                {(report.views_count || 0).toLocaleString("id-ID")}
              </span>
            </div>
          </div>

        </div>
      </div>
    </article>
  );
}