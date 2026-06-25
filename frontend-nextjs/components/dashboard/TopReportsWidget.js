"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import {
  Eye,
  TrendingUp,
  Play,
  ImageOff,
  Flame,
  Star,
  BarChart3,
  Loader2,
  AlertCircle,
  Inbox,
} from "lucide-react";

const BASE_URL = "http://localhost:5000";

// ── Parse media_url ──────────────────────────────────────────────────────────
const getFirstMediaUrl = (mediaUrl) => {
  if (!mediaUrl) return null;
  let parsed = mediaUrl;
  if (typeof mediaUrl === "string") {
    try {
      parsed = JSON.parse(mediaUrl);
    } catch {
      parsed = mediaUrl;
    }
  }
  const raw = Array.isArray(parsed) ? parsed[0] : parsed;
  if (!raw) return null;
  if (/^https?:\/\//.test(raw)) return raw;
  return `${BASE_URL}${raw.startsWith("/") ? "" : "/"}${raw}`;
};

const isVideoUrl = (url) => /\.(mp4|webm|ogg|mov)$/i.test(url ?? "");

// ── Rank config ───────────────────────────────────────────────────────────────
const RANK_CONFIG = [
  {
    label: "1",
    accent: "#F59E0B",
    bg: "from-amber-50 to-yellow-50",
    border: "border-amber-200/80",
    badge: "bg-amber-400 text-white",
    ring: "ring-amber-300/50",
    icon: <Flame size={11} className="text-amber-500" fill="currentColor" />,
  },
  {
    label: "2",
    accent: "#6366F1",
    bg: "from-indigo-50 to-violet-50",
    border: "border-indigo-200/60",
    badge: "bg-indigo-400 text-white",
    ring: "ring-indigo-200/50",
    icon: <Star size={11} className="text-indigo-400" fill="currentColor" />,
  },
  {
    label: "3",
    accent: "#10B981",
    bg: "from-emerald-50 to-teal-50",
    border: "border-emerald-200/60",
    badge: "bg-emerald-400 text-white",
    ring: "ring-emerald-200/50",
    icon: <BarChart3 size={11} className="text-emerald-500" />,
  },
];

const getConfig = (rank) =>
  RANK_CONFIG[rank - 1] ?? {
    label: String(rank),
    accent: "#94A3B8",
    bg: "from-slate-50 to-gray-50",
    border: "border-slate-200/60",
    badge: "bg-slate-300 text-slate-600",
    ring: "ring-slate-200/50",
    icon: null,
  };

// ── MediaThumb ────────────────────────────────────────────────────────────────
function MediaThumb({ mediaUrl, title, accent }) {
  const [imgError, setImgError] = useState(false);
  const url = getFirstMediaUrl(mediaUrl);
  const isVideo = url && isVideoUrl(url);

  if (!url || imgError) {
    return (
      <div
        className="w-16 h-16 rounded-2xl flex items-center justify-center shrink-0"
        style={{ background: `${accent}18` }}
      >
        <ImageOff size={16} style={{ color: accent }} className="opacity-60" />
      </div>
    );
  }

  if (isVideo) {
    return (
      <div className="relative w-16 h-16 rounded-2xl overflow-hidden shrink-0 bg-slate-900 shadow-md">
        <video
          src={url}
          className="w-full h-full object-cover opacity-70"
          muted
          preload="metadata"
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center shadow-lg"
            style={{ background: accent }}
          >
            <Play size={10} className="text-white ml-0.5" fill="currentColor" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-16 h-16 rounded-2xl overflow-hidden shrink-0 shadow-md">
      <img
        src={url}
        alt={title}
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        onError={() => setImgError(true)}
      />
    </div>
  );
}

// ── Rank Badge ────────────────────────────────────────────────────────────────
function RankBadge({ rank, config }) {
  return (
    <div
      className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black shadow-sm ${config.badge}`}
    >
      {rank <= 3 ? config.icon : <span>{rank}</span>}
    </div>
  );
}

// ── Progress Bar ──────────────────────────────────────────────────────────────
function ViewBar({ views, maxViews, accent }) {
  const pct = maxViews > 0 ? Math.round((views / maxViews) * 100) : 0;
  return (
    <div className="w-full h-1 rounded-full bg-slate-100 overflow-hidden mt-2">
      <div
        className="h-full rounded-full transition-all duration-700"
        style={{ width: `${pct}%`, background: accent }}
      />
    </div>
  );
}

// ── Skeleton ──────────────────────────────────────────────────────────────────
function SkeletonItem({ i }) {
  return (
    <div
      className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 animate-pulse"
      style={{ animationDelay: `${i * 80}ms` }}
    >
      <div className="w-16 h-16 rounded-2xl bg-slate-200 shrink-0" />
      <div className="flex-1 space-y-2 min-w-0">
        <div className="h-3 bg-slate-200 rounded w-4/5" />
        <div className="h-2.5 bg-slate-150 rounded w-3/5" />
        <div className="h-1 bg-slate-100 rounded w-full mt-3" />
      </div>
      <div className="w-5 h-5 rounded-full bg-slate-200 shrink-0" />
    </div>
  );
}

// ── Report Card ───────────────────────────────────────────────────────────────
function ReportCard({ report, rank, maxViews }) {
  const config = getConfig(rank);
  const views = Number(report.total_views);

  return (
    <li
      className={`
        group relative flex items-center gap-3 p-3 rounded-2xl border
        bg-gradient-to-r ${config.bg} ${config.border}
        hover:shadow-md hover:ring-2 ${config.ring}
        transition-all duration-300 cursor-default
      `}
    >
      {/* Rank badge top-right */}
      <div className="absolute top-2.5 right-2.5">
        <RankBadge rank={rank} config={config} />
      </div>

      {/* Media */}
      <MediaThumb
        mediaUrl={report.media_url}
        title={report.title}
        accent={config.accent}
      />

      {/* Content */}
      <div className="flex-1 min-w-0 pr-6">
        <p
          className="text-[13px] font-bold text-slate-800 truncate leading-tight"
          title={report.title}
        >
          {report.title}
        </p>
        <p className="text-[11px] text-slate-400 truncate mt-0.5">
          oleh{" "}
          <span className="font-semibold text-slate-500">{report.name}</span>
        </p>

        {/* Views */}
        <div className="flex items-center gap-1 mt-1.5">
          <Eye size={10} style={{ color: config.accent }} className="shrink-0" />
          <span
            className="text-[11px] font-black leading-none"
            style={{ color: config.accent }}
          >
            {views.toLocaleString("id-ID")}
          </span>
          <span className="text-[10px] text-slate-400 leading-none">views</span>
        </div>

        {/* Progress bar */}
        <ViewBar views={views} maxViews={maxViews} accent={config.accent} />
      </div>
    </li>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function TopReportsWidget() {
  const [topReports, setTopReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTopReports = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(`${BASE_URL}/api/analytics/top-reports`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = res.data?.data ?? res.data;
        setTopReports(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Failed to fetch top reports:", err);
        setError("Gagal memuat data laporan.");
      } finally {
        setLoading(false);
      }
    };
    fetchTopReports();
  }, []);

  if (loading) {
    return (
      <div className="space-y-2">
        {[...Array(5)].map((_, i) => (
          <SkeletonItem key={i} i={i} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-8 gap-2">
        <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center">
          <AlertCircle size={18} className="text-red-400" />
        </div>
        <p className="text-xs text-red-400 font-semibold">{error}</p>
        <p className="text-[11px] text-slate-400">Coba muat ulang halaman</p>
      </div>
    );
  }

  if (topReports.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-10 gap-2">
        <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center">
          <Inbox size={18} className="text-slate-400" />
        </div>
        <p className="text-xs text-slate-500 font-semibold">Belum ada laporan</p>
        <p className="text-[11px] text-slate-400">Data akan muncul di sini</p>
      </div>
    );
  }

  const maxViews = Math.max(...topReports.map((r) => Number(r.total_views)));

  return (
    <ol className="space-y-2">
      {topReports.map((report, index) => (
        <ReportCard
          key={report.id}
          report={report}
          rank={index + 1}
          maxViews={maxViews}
        />
      ))}
    </ol>
  );
}