import { motion } from "framer-motion";
import {
  Send,
  Loader2,
  Tag,
  AlertTriangle,
  Type,
  Eye,
  EyeOff,
  FileText,
} from "lucide-react";
import { PRIORITY_CONFIG, CATEGORIES } from "./constants";
import { SectionLabel } from "./ui";
import { ProgressStepper } from "./ProgressStepper";

export const ReportForm = ({ formData, onChange, onPriorityChange, onAnonymousToggle, onSubmit, loading, step }) => {
  const priorityCfg = PRIORITY_CONFIG[formData.priority];

  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm shadow-slate-100 p-5">
      <ProgressStepper currentStep={step} />

      <form onSubmit={onSubmit} className="space-y-6">
        {/* Title */}
        <div>
          <SectionLabel icon={Type} label="Judul Laporan" />
          <input
            name="title"
            required
            placeholder="Apa yang ingin Anda laporkan?"
            className="w-full text-2xl font-black border-none outline-none placeholder:text-slate-200 text-slate-800 bg-transparent focus:ring-0 leading-tight"
            onChange={onChange}
          />
          {formData.title && (
            <div className="mt-2 h-0.5 bg-gradient-to-r from-indigo-500 to-violet-400 rounded-full" />
          )}
        </div>

        {/* Category & Priority */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Category */}
          <div>
            <SectionLabel icon={Tag} label="Kategori" />
            <div className="relative">
              <select
                name="category"
                onChange={onChange}
                className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-700 text-sm outline-none appearance-none focus:bg-white focus:border-indigo-400 focus:ring-4 ring-indigo-50 transition-all cursor-pointer"
              >
                {CATEGORIES.map(({ value, label }) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
              <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                <svg width="12" height="8" viewBox="0 0 12 8" fill="none">
                  <path d="M1 1L6 7L11 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </div>
            </div>
          </div>

          {/* Priority */}
          <div>
            <SectionLabel icon={AlertTriangle} label="Tingkat Urgensi" />
            <div className="flex gap-1.5 p-1 bg-slate-100 rounded-2xl">
              {Object.entries(PRIORITY_CONFIG).map(([key, cfg]) => {
                const active = formData.priority === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => onPriorityChange(key)}
                    className={`flex-1 py-2.5 px-1 rounded-xl text-[10px] font-black uppercase tracking-wide transition-all duration-200 flex flex-col items-center gap-0.5 ${
                      active
                        ? `${cfg.activeBg} ${cfg.activeText} shadow-md scale-[1.03]`
                        : `${cfg.inactiveText} hover:bg-white/60`
                    }`}
                  >
                    <span className="text-base leading-none">{cfg.emoji}</span>
                    <span>{cfg.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Priority indicator bar */}
        <motion.div
          key={formData.priority}
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className={`flex items-center gap-3 p-4 rounded-2xl border ${priorityCfg.bg} ${priorityCfg.border}`}
        >
          <div className={`w-2.5 h-2.5 rounded-full ${priorityCfg.dot} animate-pulse`} />
          <div>
            <p className={`text-xs font-black ${priorityCfg.badgeText}`}>
              {priorityCfg.emoji} Urgensi {priorityCfg.label}
            </p>
            <p className="text-[10px] text-slate-500 font-medium">
              {formData.priority === "low" && "Masalah umum, tidak mendesak"}
              {formData.priority === "medium" && "Perlu perhatian dalam waktu dekat"}
              {formData.priority === "high" && "Butuh penanganan segera!"}
            </p>
          </div>
        </motion.div>

        {/* Description */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <SectionLabel icon={FileText} label="Detail Kejadian" />
            <span
              className={`text-[10px] font-bold ${
                formData.description.length > 450 ? "text-red-400" : "text-slate-400"
              }`}
            >
              {formData.description.length}/500
            </span>
          </div>
          <textarea
            name="description"
            required
            maxLength={500}
            rows="5"
            placeholder="Ceritakan secara detail kronologi kejadian — kapan, di mana, apa yang terjadi, dan siapa yang terlibat..."
            className="w-full p-5 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:bg-white focus:border-indigo-400 focus:ring-4 ring-indigo-50 transition-all resize-none font-medium text-slate-700 text-sm leading-relaxed placeholder:text-slate-400"
            onChange={onChange}
          />
        </div>

        {/* Anonymous toggle */}
        <div
          onClick={onAnonymousToggle}
          className={`flex items-center justify-between p-5 rounded-2xl border-2 transition-all duration-300 cursor-pointer group ${
            formData.is_anonymous
              ? "bg-slate-900 border-slate-800 shadow-xl shadow-slate-200"
              : "bg-white border-slate-100 hover:border-slate-200 hover:bg-slate-50"
          }`}
        >
          <div className="flex items-center gap-3.5">
            <div
              className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-all ${
                formData.is_anonymous ? "bg-white/10 text-white" : "bg-slate-100 text-slate-500"
              }`}
            >
              {formData.is_anonymous ? <EyeOff size={18} /> : <Eye size={18} />}
            </div>
            <div>
              <p className={`text-sm font-black ${formData.is_anonymous ? "text-white" : "text-slate-800"}`}>
                Lapor Secara Anonim
              </p>
              <p className={`text-[10px] font-medium ${formData.is_anonymous ? "text-slate-400" : "text-slate-500"}`}>
                Nama Anda disembunyikan dari publik
              </p>
            </div>
          </div>
          <div className={`w-11 h-6 rounded-full relative transition-colors ${formData.is_anonymous ? "bg-indigo-500" : "bg-slate-200"}`}>
            <motion.div
              animate={{ x: formData.is_anonymous ? 22 : 3 }}
              transition={{ type: "spring", stiffness: 400, damping: 28 }}
              className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm"
            />
          </div>
        </div>

        {/* Submit button */}
        <button
          type="submit"
          disabled={loading}
          className={`w-full py-5 rounded-2xl font-black flex items-center justify-center gap-3 transition-all duration-200 active:scale-[0.98] group text-sm ${
            loading
              ? "bg-slate-200 text-slate-400 cursor-not-allowed"
              : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-xl shadow-indigo-200 hover:shadow-2xl hover:shadow-indigo-200"
          }`}
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin" size={18} />
              <span>Mengirim...</span>
            </>
          ) : (
            <>
              <span className="uppercase tracking-[0.15em]">Kirim Laporan Sekarang</span>
              <Send
                size={16}
                className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
              />
            </>
          )}
        </button>
      </form>
    </div>
  );
};