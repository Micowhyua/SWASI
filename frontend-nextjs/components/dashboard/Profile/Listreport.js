import { useRouter } from "next/navigation";
import { Video, Bookmark, Heart, Layers, FolderOpen, Clock } from "lucide-react";
import { API } from "./api";

const TABS = [
  { id: "all",      label: "Semua Laporan",  icon: Layers },
  { id: "video",    label: "Lampiran Video", icon: Video },
  { id: "favorite", label: "Arsip Favorit",  icon: Bookmark },
  { id: "liked",    label: "Disukai",        icon: Heart },
];

function filterReports(reports, tab) {
  switch (tab) {
    case "video":    return reports.filter((r) => r.media_type === "video");
    case "favorite": return reports.filter((r) => r.is_favorited);
    case "liked":    return reports.filter((r) => r.is_liked);
    default:         return reports;
  }
}

export function ReportList({ reports, activeTab, onTabChange }) {
  const router = useRouter();
  const displayed = filterReports(reports, activeTab);

  return (
    <div className="space-y-6">
      {/* Tab filter */}
      <div className="bg-white border border-slate-100 rounded-xl p-1.5 shadow-sm flex items-center overflow-x-auto gap-1">
        {TABS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              onClick={() => onTabChange(id)}
              className={`flex items-center gap-2 py-2 px-4 text-xs font-semibold rounded-lg transition-all whitespace-nowrap
                ${isActive
                  ? "bg-slate-900 text-white shadow-sm"
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                }`}
            >
              <Icon size={14} />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {displayed.length > 0 ? (
          displayed.map((report) => {
            let fileUrl = null;
            try {
              const files =
                typeof report.media_url === "string"
                  ? JSON.parse(report.media_url)
                  : report.media_url;
              if (files?.length > 0) fileUrl = `${API}${files[0]}`;
            } catch {}

            return (
              <div
                key={report.id}
                onClick={() => router.push("/dashboard")}
                className="bg-white border border-slate-100 rounded-xl overflow-hidden p-3.5 hover:shadow-md transition-all duration-200 cursor-pointer flex gap-4 group items-center"
              >
                <div className="w-16 h-16 rounded-lg bg-slate-100 overflow-hidden shrink-0 border border-slate-100 relative">
                  {report.media_type === "video" ? (
                    <video src={fileUrl} className="w-full h-full object-cover" />
                  ) : (
                    <img src={fileUrl} alt="Preview" className="w-full h-full object-cover" />
                  )}
                  {report.media_type === "video" && (
                    <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                      <Video size={12} className="text-white" />
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                      {report.media_type === "video" ? "MP4 / Clip" : "Image / Doc"}
                    </span>
                    <span className="text-[11px] text-slate-400 flex items-center gap-1">
                      <Clock size={10} /> Latent ID: #{report.id?.toString().slice(-4) ?? "00"}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slate-700 truncate group-hover:text-blue-600 transition-colors">
                    Peninjauan berkas lampiran sistem laporan
                  </p>
                  <p className="text-[11px] text-slate-400 truncate mt-0.5">
                    Klik untuk memproses log data
                  </p>
                </div>
              </div>
            );
          })
        ) : (
          <div className="col-span-1 sm:col-span-2 flex flex-col items-center justify-center py-20 text-slate-400 bg-white rounded-2xl border border-dashed border-slate-200 shadow-sm">
            <FolderOpen size={36} className="text-slate-300 mb-2" />
            <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
              Arsip Berkas Kosong
            </p>
            <p className="text-[11px] text-slate-400 mt-1">
              Tidak ada entri data pada kategori filter ini
            </p>
          </div>
        )}
      </div>
    </div>
  );
}