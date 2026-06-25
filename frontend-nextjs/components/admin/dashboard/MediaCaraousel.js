// components/admin/dashboard/MediaCarousel.jsx
"use client";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { NoMedia } from "./Badges";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export function MediaCarousel({ mediaFiles }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  if (!mediaFiles || mediaFiles.length === 0) return <NoMedia />;

  const total = mediaFiles.length;

  const getFileUrl = (path) =>
    path.startsWith("http") ? path : `${API_BASE_URL}${path}`;

  const getFileType = (path) => {
    const ext = path.split("?")[0].split(".").pop().toLowerCase();
    return ["mp4", "webm", "ogg", "mov", "avi"].includes(ext) ? "video" : "image";
  };

  const prev = (e) => { e.stopPropagation(); setCurrentIndex((i) => (i - 1 + total) % total); };
  const next = (e) => { e.stopPropagation(); setCurrentIndex((i) => (i + 1) % total); };

  const currentFile = mediaFiles[currentIndex];
  const currentType = getFileType(currentFile);

  return (
    <div className="w-full md:w-48 h-36 bg-slate-900 rounded-[1.5rem] overflow-hidden flex-shrink-0 relative border border-slate-700 shadow-inner">
      {currentType === "video" ? (
        <video
          key={`v-${currentIndex}`}
          src={getFileUrl(currentFile)}
          className="w-full h-full object-cover"
          muted
          playsInline
        />
      ) : (
        <img
          key={`i-${currentIndex}`}
          src={getFileUrl(currentFile)}
          className="w-full h-full object-cover transition-opacity duration-200"
          alt={`media ${currentIndex + 1}`}
          loading="lazy"
        />
      )}

      {currentType === "video" && (
        <div className="absolute top-1.5 left-1.5 bg-black/60 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-md z-10 tracking-wider">
          VIDEO
        </div>
      )}

      {total > 1 && (
        <>
          <button
            onClick={prev}
            className="absolute left-1 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/75 transition z-10"
          >
            <ChevronLeft size={14} />
          </button>
          <button
            onClick={next}
            className="absolute right-1 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/75 transition z-10"
          >
            <ChevronRight size={14} />
          </button>
          <div className="absolute top-1.5 right-1.5 bg-black/60 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-md z-10 select-none">
            {currentIndex + 1}/{total}
          </div>
          <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-1 z-10">
            {mediaFiles.map((_, i) => (
              <button
                key={i}
                onClick={(e) => { e.stopPropagation(); setCurrentIndex(i); }}
                className={`rounded-full transition-all ${
                  i === currentIndex ? "bg-white w-3 h-1" : "bg-white/50 w-1 h-1 hover:bg-white/75"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}