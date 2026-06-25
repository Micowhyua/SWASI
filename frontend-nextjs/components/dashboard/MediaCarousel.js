"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Play, Video } from "lucide-react";
import MediaTracker from "./MediaTracker";

function getFileUrl(path) {
  return path.startsWith("http") ? path : `http://localhost:5000${path}`;
}

function getFileType(path) {
  const ext = path.split("?")[0].split(".").pop().toLowerCase();
  return ["mp4", "webm", "ogg", "mov", "avi"].includes(ext) ? "video" : "image";
}

export default function MediaCarousel({ mediaFiles, reportId }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [imgLoaded, setImgLoaded] = useState(false);

  if (!mediaFiles || mediaFiles.length === 0) return null;

  const total = mediaFiles.length;
  const currentFile = mediaFiles[currentIndex];
  const currentType = getFileType(currentFile);

  const prev = (e) => {
    e.stopPropagation();
    setImgLoaded(false);
    setCurrentIndex((i) => (i - 1 + total) % total);
  };

  const next = (e) => {
    e.stopPropagation();
    setImgLoaded(false);
    setCurrentIndex((i) => (i + 1) % total);
  };

  return (
    <div className="relative w-full rounded-2xl overflow-hidden bg-gray-950 shadow-md"
      style={{ aspectRatio: "16/9" }}>

      {/* Blur placeholder / loading shimmer */}
      {!imgLoaded && currentType === "image" && (
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 via-slate-100 to-slate-200 animate-pulse z-0" />
      )}

      <MediaTracker reportId={reportId} mediaType={currentType}>
        {currentType === "video" ? (
          <video
            key={`video-${currentIndex}`}
            src={getFileUrl(currentFile)}
            className="w-full h-full object-cover"
            loop
            playsInline
            controls
            onClick={(e) => e.stopPropagation()}
          />
        ) : (
          <img
            key={`img-${currentIndex}`}
            src={getFileUrl(currentFile)}
            className={`w-full h-full object-cover transition-opacity duration-300 ${imgLoaded ? "opacity-100" : "opacity-0"}`}
            alt={`media ${currentIndex + 1}`}
            loading="lazy"
            onLoad={() => setImgLoaded(true)}
          />
        )}
      </MediaTracker>

      {/* Video badge */}
      {currentType === "video" && (
        <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5 bg-black/60 backdrop-blur-sm text-white text-[10px] font-bold px-2.5 py-1 rounded-full tracking-widest uppercase">
          <Video size={10} />
          Video
        </div>
      )}

      {/* Counter badge */}
      {total > 1 && (
        <div className="absolute top-3 right-3 z-10 bg-black/60 backdrop-blur-sm text-white text-[10px] font-bold px-2.5 py-1 rounded-full select-none tabular-nums">
          {currentIndex + 1} / {total}
        </div>
      )}

      {/* Prev / Next buttons */}
      {total > 1 && (
        <>
          <button
            onClick={prev}
            aria-label="Sebelumnya"
            className="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-white flex items-center justify-center hover:bg-white/30 active:scale-90 transition-all shadow-lg"
          >
            <ChevronLeft size={18} strokeWidth={2.5} />
          </button>
          <button
            onClick={next}
            aria-label="Berikutnya"
            className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-white flex items-center justify-center hover:bg-white/30 active:scale-90 transition-all shadow-lg"
          >
            <ChevronRight size={18} strokeWidth={2.5} />
          </button>
        </>
      )}

      {/* Dot indicators */}
      {total > 1 && (
        <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5 z-10">
          {mediaFiles.map((_, i) => (
            <button
              key={i}
              onClick={(e) => { e.stopPropagation(); setCurrentIndex(i); setImgLoaded(false); }}
              aria-label={`Ke media ${i + 1}`}
              className={`rounded-full transition-all duration-300 ${
                i === currentIndex
                  ? "bg-white w-5 h-1.5 shadow"
                  : "bg-white/40 w-1.5 h-1.5 hover:bg-white/70"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}