import { AnimatePresence, motion } from "framer-motion";
import { Camera, Trash2, Plus } from "lucide-react";
import { SectionLabel } from "./ui";

export const MediaUploader = ({ previews, currentIndex, onFileChange, onRemove, onThumbClick }) => (
  <div className="bg-white rounded-3xl border border-slate-100 shadow-sm shadow-slate-100 overflow-hidden">
    <div className="p-5 pb-4 flex items-center justify-between border-b border-slate-50">
      <SectionLabel icon={Camera} label="Bukti Media" />
      <span className="text-[10px] font-bold text-slate-400">{previews.length}/5 file</span>
    </div>

    {/* Main preview area */}
    <div className="relative bg-slate-900 aspect-video overflow-hidden">
      <AnimatePresence mode="wait">
        {previews.length > 0 ? (
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="w-full h-full"
          >
            {previews[currentIndex].type === "video" ? (
              <video
                src={previews[currentIndex].url}
                className="w-full h-full object-cover"
                autoPlay
                muted
                loop
              />
            ) : (
              <img
                src={previews[currentIndex].url}
                className="w-full h-full object-cover"
                alt="preview"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />

            <button
              type="button"
              onClick={() => onRemove(currentIndex)}
              className="absolute top-3 right-3 w-8 h-8 bg-red-500 hover:bg-red-600 text-white rounded-xl flex items-center justify-center transition-all"
            >
              <Trash2 size={14} />
            </button>

            {previews.length > 1 && (
              <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5">
                {previews.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => onThumbClick(i)}
                    className={`h-1.5 rounded-full transition-all ${
                      i === currentIndex ? "w-5 bg-white" : "w-1.5 bg-white/50"
                    }`}
                  />
                ))}
              </div>
            )}
          </motion.div>
        ) : (
          <label className="absolute inset-0 flex flex-col items-center justify-center cursor-pointer group">
            <div className="w-14 h-14 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center mb-3 group-hover:bg-white/20 transition-all">
              <Camera size={24} className="text-white/60" />
            </div>
            <p className="text-white font-bold text-sm">Unggah Foto / Video</p>
            <p className="text-white/50 text-xs mt-1">Klik atau seret file ke sini</p>
            <input
              type="file"
              multiple
              accept="image/*,video/*"
              onChange={onFileChange}
              className="hidden"
            />
          </label>
        )}
      </AnimatePresence>
    </div>

    {/* Thumbnail strip */}
    {previews.length > 0 && (
      <div className="p-3 flex gap-2 bg-slate-50 border-t border-slate-100">
        {previews.map((p, i) => (
          <button
            key={i}
            type="button"
            onClick={() => onThumbClick(i)}
            className={`w-12 h-12 rounded-xl overflow-hidden border-2 transition-all ${
              i === currentIndex
                ? "border-indigo-500 shadow-md"
                : "border-transparent opacity-60 hover:opacity-100"
            }`}
          >
            <img src={p.url} className="w-full h-full object-cover" alt="" />
          </button>
        ))}
        <label className="w-12 h-12 rounded-xl border-2 border-dashed border-slate-200 flex items-center justify-center cursor-pointer hover:border-indigo-300 hover:bg-indigo-50 transition-all">
          <Plus size={16} className="text-slate-400" />
          <input
            type="file"
            multiple
            accept="image/*,video/*"
            onChange={onFileChange}
            className="hidden"
          />
        </label>
      </div>
    )}
  </div>
);