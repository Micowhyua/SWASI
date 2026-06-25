// components/admin/dashboard/MapModal.jsx
"use client";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, X, Map } from "lucide-react";

const LeafletMiniMap = dynamic(() => import("../../Leafletminimap.js"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-slate-100 animate-pulse flex items-center justify-center text-slate-400 text-xs font-bold">
      Memuat peta...
    </div>
  ),
});

export function MapModal({ report, onClose }) {
  return (
    <AnimatePresence>
      {report && (
        <motion.div
          key="map-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            key="map-card"
            initial={{ opacity: 0, scale: 0.92, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="bg-white rounded-[2rem] overflow-hidden shadow-2xl w-full max-w-2xl flex flex-col"
            style={{ maxHeight: "90vh" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <div>
                <h3 className="font-black text-slate-800 text-lg leading-tight">{report.title}</h3>
                <p className="text-xs text-slate-400 font-semibold flex items-center gap-1 mt-0.5">
                  <MapPin size={11} />
                  {report.location ||
                    `${parseFloat(report.latitude).toFixed(5)}, ${parseFloat(report.longitude).toFixed(5)}`}
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-2 bg-slate-100 hover:bg-red-50 hover:text-red-500 rounded-xl transition"
              >
                <X size={18} />
              </button>
            </div>

            <div className="w-full" style={{ height: "420px" }}>
              <LeafletMiniMap
                latitude={parseFloat(report.latitude)}
                longitude={parseFloat(report.longitude)}
                interactive={true}
              />
            </div>

            <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 flex items-center gap-6 text-xs font-bold text-slate-500">
              <span>
                Lat:{" "}
                <span className="text-slate-700 font-mono">
                  {parseFloat(report.latitude).toFixed(6)}
                </span>
              </span>
              <span>
                Lng:{" "}
                <span className="text-slate-700 font-mono">
                  {parseFloat(report.longitude).toFixed(6)}
                </span>
              </span>
              <a
                href={`https://www.openstreetmap.org/?mlat=${report.latitude}&mlon=${report.longitude}&zoom=16`}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-auto text-blue-500 hover:underline flex items-center gap-1"
              >
                <Map size={12} /> Buka di OSM
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}