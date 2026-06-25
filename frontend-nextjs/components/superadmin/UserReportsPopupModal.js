import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import { X, Home, FileText, MapPin, Users, UserCheck, UserX, Image as ImageIcon, Play } from "lucide-react";
import { ReportStatusBadge } from "./Badges";
import MediaCarousel from "../dashboard/MediaCarousel.js";
import parseMediaFiles from "../../hooks/parseMediaFiles.js";

const LeafletMinimap = dynamic(() => import("../Leafletminimap.js"), {
  ssr: false,
  loading: () => (
    <div className="h-28 w-full bg-blue-50 animate-pulse flex items-center justify-center text-blue-300 text-xs">
      Memuat Peta...
    </div>
  ),
});

function getFileType(path) {
  if (!path) return "image";
  const ext = path.split("?")[0].split(".").pop().toLowerCase();
  return ["mp4", "webm", "ogg", "mov", "avi"].includes(ext) ? "video" : "image";
}

export default function UserReportsPopupModal({ isOpen, onClose, userData, allReports, onOpenMedia }) {
  if (!isOpen || !userData) return null;

  const userSpecificReports = allReports.filter(
    (r) => Number(r.user_id) === Number(userData.id)
  );
  const countApproved = userSpecificReports.filter((r) => r.status === "approved").length;
  const countPending  = userSpecificReports.filter((r) => r.status === "pending").length;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[70] flex items-center justify-center p-6 backdrop-blur-md bg-black/50"
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0, y: 24 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.94, opacity: 0, y: 24 }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
            className="bg-white w-full max-w-5xl rounded-2xl shadow-2xl overflow-hidden border border-slate-200 flex flex-col max-h-[92vh]"
          >
            {/* ── Header ── */}
            <div className="bg-blue-800 px-6 py-5 flex items-center justify-between gap-4 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-white font-bold text-xl shrink-0">
                  {(userData.name || "U").charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-[15px] text-white leading-snug truncate">
                    Laporan Pengaduan — {userData.name}
                  </div>
                  <div className="flex items-center gap-2 mt-1 text-[11px] text-blue-300 flex-wrap">
                    <span className="flex items-center gap-1">
                      <Home size={11} /> Rumah No. {userData.nomor_rumah || "-"}
                    </span>
                    <span className="text-blue-600">|</span>
                    <span className="flex items-center gap-1">
                      <FileText size={11} /> {userData.email}
                    </span>
                    <span className="bg-white/10 border border-white/20 text-white/80 text-[10px] px-2 py-0.5 rounded-full">
                      {userData.is_verified ? "Terverifikasi" : "Belum Verifikasi"}
                    </span>
                  </div>
                </div>
              </div>
              <motion.button
                whileHover={{ rotate: 90 }}
                transition={{ duration: 0.18 }}
                onClick={onClose}
                className="w-9 h-9 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-white/80 hover:text-white hover:bg-white/20 transition shrink-0"
              >
                <X size={17} />
              </motion.button>
            </div>

            {/* ── Stat Strip ── */}
            <div className="grid grid-cols-3 border-b border-slate-100 shrink-0">
              {[
                { icon: <FileText size={15} className="text-blue-700" />, bg: "bg-blue-50", val: userSpecificReports.length, lbl: "Total laporan", valCls: "text-slate-800" },
                { icon: <UserCheck size={15} className="text-green-700" />, bg: "bg-green-50", val: countApproved, lbl: "Disetujui", valCls: "text-green-700" },
                { icon: <UserX size={15} className="text-amber-600" />, bg: "bg-amber-50", val: countPending, lbl: "Menunggu", valCls: "text-amber-600" },
              ].map((s, i) => (
                <div key={i} className={`flex items-center gap-3 px-5 py-3.5 ${i < 2 ? "border-r border-slate-100" : ""}`}>
                  <div className={`w-8 h-8 rounded-lg ${s.bg} flex items-center justify-center shrink-0`}>{s.icon}</div>
                  <div>
                    <div className={`text-xl font-black ${s.valCls}`}>{s.val}</div>
                    <div className="text-[10px] text-slate-400 tracking-wide">{s.lbl}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* ── Daftar Laporan ── */}
            <div className="overflow-y-auto flex-1 p-5 space-y-4 bg-slate-50/60">
              {userSpecificReports.length === 0 ? (
                <div className="py-16 flex flex-col items-center gap-3 text-slate-400">
                  <FileText size={36} className="text-slate-200" />
                  <p className="text-sm italic">Belum ada laporan dari warga ini.</p>
                </div>
              ) : (
                userSpecificReports.map((report, i) => {
                  const mediaFiles = parseMediaFiles(report.media_url);
                  const hasMedia   = mediaFiles && mediaFiles.length > 0;
                  const hasGPS     = report.latitude && report.longitude;
                  const firstType  = hasMedia ? getFileType(mediaFiles[0]) : null;

                  return (
                    <motion.div
                      key={report.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.055 }}
                      className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:border-blue-200 hover:shadow-sm transition-all"
                    >
                      {/* ── Magazine grid: media kiri, info + peta kanan ── */}
                      <div className="grid grid-cols-[52%_minmax(0,1fr)]" style={{ minHeight: 220 }}>

                        {/* Kolom kiri — media */}
                        {hasMedia ? (
                          <div
                            onClick={() => onOpenMedia(mediaFiles[0])}
                            className="relative bg-slate-900 overflow-hidden cursor-zoom-in"
                            style={{ gridRow: "1 / 3" }}
                          >
                            <div className="absolute inset-0">
                              <MediaCarousel mediaFiles={mediaFiles} reportId={report.id} />
                            </div>
                            {/* tag tipe media */}
                            <div className="absolute top-2.5 left-2.5 bg-black/55 text-white text-[10px] px-2 py-1 rounded-full flex items-center gap-1 border border-white/10 z-10">
                              {firstType === "video"
                                ? <><Play size={9} /> Video</>
                                : <><ImageIcon size={9} /> Foto</>}
                            </div>
                            {/* jumlah media */}
                            {mediaFiles.length > 1 && (
                              <div className="absolute bottom-2.5 left-2.5 bg-black/50 text-white text-[10px] px-2 py-1 rounded-full border border-white/10 z-10">
                                {mediaFiles.length} media
                              </div>
                            )}
                          </div>
                        ) : (
                          <div
                            className="flex flex-col items-center justify-center gap-2 bg-slate-50 border-r border-slate-100 text-slate-300 text-xs"
                            style={{ gridRow: "1 / 3" }}
                          >
                            <ImageIcon size={28} className="text-slate-200" />
                            Tidak ada media
                          </div>
                        )}

                        {/* Kolom kanan atas — info laporan */}
                        <div className="p-4 flex flex-col gap-2 border-b border-slate-100 border-l border-slate-100">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="font-bold text-[13px] text-slate-800 leading-snug flex-1">
                              {report.title || "Tanpa Judul"}
                            </h4>
                            <ReportStatusBadge status={report.status} />
                          </div>
                          <p className="text-slate-500 text-[11px] leading-relaxed line-clamp-3 flex-1">
                            {report.description || "-"}
                          </p>
                          <div className="flex items-center gap-1.5 text-[10px] text-slate-400 pt-1 border-t border-dashed border-slate-100">
                            <FileText size={11} />
                            {new Date(report.created_at || Date.now()).toLocaleDateString("id-ID", {
                              day: "numeric", month: "long", year: "numeric",
                            })}
                          </div>
                        </div>

                        {/* Kolom kanan bawah — peta / no GPS */}
                        <div className="border-l border-slate-100 overflow-hidden">
                          {hasGPS ? (
                            <>
                              <div className="w-full h-28 relative z-10">
                                <LeafletMinimap reports={[report]} />
                              </div>
                              <div className="flex items-center gap-1.5 px-3 py-2 bg-blue-50 border-t border-blue-100">
                                <MapPin size={11} className="text-blue-500 shrink-0" />
                                <span className="text-[10px] text-blue-600 font-medium truncate">
                                  {report.latitude}, {report.longitude}
                                </span>
                              </div>
                            </>
                          ) : (
                            <div className="h-full flex items-center justify-center px-3 gap-2 bg-slate-50 min-h-[80px]">
                              <MapPin size={13} className="text-slate-300 shrink-0" />
                              <span className="text-[10px] text-slate-400 italic leading-snug">
                                Tidak ada data GPS
                              </span>
                            </div>
                          )}
                        </div>

                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>

            {/* ── Footer ── */}
            <div className="px-6 py-3.5 bg-white border-t border-slate-100 flex items-center justify-between shrink-0">
              <div className="text-[12px] text-slate-500 flex items-center gap-2">
                <Users size={14} className="text-slate-400" />
                <span>
                  <strong className="text-slate-700 font-bold">{userData.name}</strong>
                  {" "}— {userSpecificReports.length} laporan tercatat
                </span>
              </div>
              <motion.button
                onClick={onClose}
                whileTap={{ scale: 0.97 }}
                className="px-6 py-2 bg-blue-800 hover:bg-blue-900 text-white font-bold rounded-xl text-[12px] transition"
              >
                Tutup Jendela
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}