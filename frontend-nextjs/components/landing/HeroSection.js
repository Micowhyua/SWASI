"use client";

import { motion } from "framer-motion";
import {
  ArrowRight, MessageSquareWarning, Shield, Clock,
  MapPin, CheckCircle2, Star
} from "lucide-react";
import Link from "next/link";

const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.12, ease: "easeOut" },
  }),
};

const features = [
  { icon: MessageSquareWarning, label: "Lapor Mudah", desc: "Kirim laporan dalam hitungan detik", color: "bg-blue-50 text-blue-600" },
  { icon: Shield, label: "Privasi Terjaga", desc: "Data pelapor aman & terlindungi", color: "bg-green-50 text-green-600" },
  { icon: Clock, label: "Pantau Real-time", desc: "Notifikasi progres laporan Anda", color: "bg-orange-50 text-orange-500" },
];

const stats = [
  { value: "2.4K+", label: "Warga Aktif" },
  { value: "98%", label: "Laporan Ditindak" },
  { value: "< 24j", label: "Respons Rata-rata" },
];

export default function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden bg-white pt-16">
      {/* Background blob */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-50 rounded-full blur-3xl opacity-60 -translate-y-1/3 translate-x-1/3 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-indigo-50 rounded-full blur-3xl opacity-40 translate-y-1/4 -translate-x-1/4 pointer-events-none" />

      <div className="max-w-6xl mx-auto px-5 md:px-8 w-full py-20 grid md:grid-cols-2 gap-16 items-center relative z-10">

        {/* Left — Text */}
        <div>
          {/* Pill badge */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0}
            className="inline-flex items-center gap-2 bg-blue-50 border border-blue-100 rounded-full px-4 py-1.5 mb-6"
          >
            <span className="w-2 h-2 bg-blue-600 rounded-full animate-pulse" />
            <span className="text-xs font-bold text-blue-700 tracking-wide uppercase">Platform Warga Digital</span>
          </motion.div>

          <motion.h1
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={1}
            className="text-4xl md:text-5xl lg:text-6xl font-black text-slate-900 leading-[1.1] tracking-tight mb-5"
          >
            Satu pintu untuk{" "}
            <span className="text-blue-600 relative">
              aspirasi
              <motion.span
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 0.8, duration: 0.5, ease: "easeOut" }}
                className="absolute -bottom-1 left-0 right-0 h-1 bg-blue-200 rounded-full origin-left block"
              />
            </span>
            <br />warga Sidamukti.
          </motion.h1>

          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={2}
            className="text-slate-500 text-base md:text-lg leading-relaxed mb-8 max-w-lg"
          >
            Platform digital untuk memudahkan warga Desa Sidamukti melaporkan
            masalah lingkungan secara cepat, mudah, dan transparan.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={3}
            className="flex flex-wrap gap-3 mb-10"
          >
            <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-7 py-3.5 rounded-2xl shadow-lg shadow-blue-200 transition-colors text-sm"
              >
                Mulai Lapor Sekarang
                <ArrowRight size={17} />
              </Link>
            </motion.div>
            <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
              <Link
                href="#cara-kerja"
                className="inline-flex items-center gap-2 bg-white border-2 border-slate-200 hover:border-blue-300 text-slate-700 font-bold px-6 py-3.5 rounded-2xl transition-all text-sm"
              >
                Lihat Cara Kerja
              </Link>
            </motion.div>
          </motion.div>

          {/* Stats row */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={4}
            className="flex gap-8"
          >
            {stats.map((s) => (
              <div key={s.label}>
                <div className="text-2xl font-black text-slate-900">{s.value}</div>
                <div className="text-xs text-slate-400 font-semibold mt-0.5">{s.label}</div>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Right — UI Mockup */}
        <div className="relative flex justify-center items-center">
          {/* Phone mockup */}
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
            className="relative"
          >
            {/* Glow */}
            <div className="absolute inset-0 bg-blue-400 blur-3xl opacity-20 scale-110 rounded-[40px]" />

            {/* Phone frame */}
            <div className="relative w-[280px] md:w-[300px] bg-slate-900 rounded-[40px] p-3 shadow-2xl shadow-slate-900/30">
              {/* Notch */}
              <div className="absolute top-5 left-1/2 -translate-x-1/2 w-24 h-6 bg-slate-900 rounded-full z-10" />

              {/* Screen */}
              <div className="bg-white rounded-[32px] overflow-hidden" style={{ height: 540 }}>
                {/* Status bar */}
                <div className="bg-white px-5 pt-8 pb-3 flex items-center justify-between">
                  <span className="text-xs font-black text-slate-800">LaporPak</span>
                  <div className="w-8 h-8 bg-blue-600 rounded-xl flex items-center justify-center text-white text-xs font-black">M</div>
                </div>

                {/* Stats bar */}
                <div className="px-4 pb-3 flex gap-3 border-b border-slate-100">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                    <span className="text-blue-600 font-black">1</span> Aduan
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                    <CheckCircle2 size={12} className="text-green-500" />
                    <span className="text-green-600 font-black">1</span> Disetujui
                  </div>
                </div>

                {/* Report card */}
                <div className="px-4 py-3">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 font-black text-xs">A</div>
                    <div>
                      <div className="text-xs font-bold text-slate-800">andrianto</div>
                      <div className="text-[10px] text-slate-400">26 Mei</div>
                    </div>
                  </div>
                  <div className="flex gap-1.5 mb-2">
                    <span className="text-[9px] font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full uppercase">Lingkungan</span>
                    <span className="text-[9px] font-bold bg-red-50 text-red-600 border border-red-200 px-2 py-0.5 rounded-full uppercase flex items-center gap-1">
                      <span className="w-1.5 h-1.5 bg-red-500 rounded-full" />HIGH
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mb-2">Jalan rusak di depan gang utama perlu segera diperbaiki</p>
                  {/* Image placeholder */}
                  <div className="w-full h-32 bg-gradient-to-br from-orange-200 via-rose-200 to-orange-400 rounded-2xl overflow-hidden flex items-end justify-end p-2">
                    <span className="text-[10px] bg-black/50 text-white px-2 py-1 rounded-full font-semibold">Lihat Penuh →</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Floating feature cards */}
          {features.map((f, i) => {
            const Icon = f.icon;
            const positions = [
              "absolute -left-16 top-12",
              "absolute -right-14 top-1/2 -translate-y-1/2",
              "absolute -left-12 bottom-16",
            ];
            return (
              <motion.div
                key={f.label}
                initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30, y: 20 }}
                animate={{ opacity: 1, x: 0, y: 0 }}
                transition={{ duration: 0.7, delay: 0.6 + i * 0.15, ease: "easeOut" }}
                whileHover={{ scale: 1.05, y: -4 }}
                className={`${positions[i]} hidden lg:flex items-center gap-2.5 bg-white rounded-2xl px-4 py-3 shadow-xl border border-slate-100 w-44 cursor-default`}
              >
                <div className={`w-9 h-9 rounded-xl ${f.color} flex items-center justify-center shrink-0`}>
                  <Icon size={18} />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-800">{f.label}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">{f.desc}</div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}