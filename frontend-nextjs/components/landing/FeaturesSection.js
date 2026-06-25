"use client";

import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef } from "react";
import {
  MessageSquarePlus, MapPin, Bell, ShieldCheck,
  BarChart3, MessageCircle, Smartphone, Globe
} from "lucide-react";

const features = [
  {
    icon: MessageSquarePlus,
    title: "Lapor Cepat & Mudah",
    desc: "Buat laporan pengaduan dengan foto, deskripsi, dan lokasi GPS hanya dalam beberapa ketukan.",
    color: "bg-blue-50",
    iconColor: "text-blue-600",
    accent: "border-blue-100",
  },
  {
    icon: MapPin,
    title: "Peta Lokasi Real-time",
    desc: "Setiap laporan disertai titik GPS akurat. Admin bisa melihat sebaran masalah di peta interaktif.",
    color: "bg-emerald-50",
    iconColor: "text-emerald-600",
    accent: "border-emerald-100",
  },
  {
    icon: Bell,
    title: "Notifikasi Status",
    desc: "Dapatkan update langsung saat laporan Anda diproses, disetujui, atau ditolak oleh petugas.",
    color: "bg-orange-50",
    iconColor: "text-orange-500",
    accent: "border-orange-100",
  },
  {
    icon: ShieldCheck,
    title: "Privasi Terlindungi",
    desc: "Identitas pelapor dijaga kerahasiaannya. Sistem enkripsi end-to-end melindungi data warga.",
    color: "bg-violet-50",
    iconColor: "text-violet-600",
    accent: "border-violet-100",
  },
  {
    icon: BarChart3,
    title: "Statistik Transparan",
    desc: "Pantau statistik laporan masuk, ditindak, dan diselesaikan secara publik dan real-time.",
    color: "bg-cyan-50",
    iconColor: "text-cyan-600",
    accent: "border-cyan-100",
  },
  {
    icon: MessageCircle,
    title: "Customer Support",
    desc: "Tim admin siap membantu warga 24 jam melalui fitur live chat yang terintegrasi langsung.",
    color: "bg-rose-50",
    iconColor: "text-rose-500",
    accent: "border-rose-100",
  },
];

const platforms = [
  { icon: Globe, label: "Web App", desc: "Akses via browser di laptop & desktop" },
  { icon: Smartphone, label: "Mobile App", desc: "Tersedia di Android & iOS" },
];

function FeatureCard({ feature, index }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const Icon = feature.icon;

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 28 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.55, delay: index * 0.08, ease: "easeOut" }}
      whileHover={{ y: -6, boxShadow: "0 20px 40px rgba(0,0,0,0.07)" }}
      className={`bg-white rounded-2xl p-6 border ${feature.accent} shadow-sm cursor-default group transition-shadow`}
    >
      <div className={`w-12 h-12 ${feature.color} rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
        <Icon size={22} className={feature.iconColor} />
      </div>
      <h3 className="font-bold text-slate-800 mb-2 text-base">{feature.title}</h3>
      <p className="text-sm text-slate-500 leading-relaxed">{feature.desc}</p>
    </motion.div>
  );
}

export default function FeaturesSection() {
  const titleRef = useRef(null);
  const titleInView = useInView(titleRef, { once: true, margin: "-60px" });

  return (
    <section id="fitur" className="py-24 bg-[#F7F8FC]">
      <div className="max-w-6xl mx-auto px-5 md:px-8">

        {/* Section header */}
        <motion.div
          ref={titleRef}
          initial={{ opacity: 0, y: 24 }}
          animate={titleInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <span className="inline-block text-xs font-extrabold text-blue-600 bg-blue-50 border border-blue-100 px-4 py-1.5 rounded-full uppercase tracking-widest mb-4">
            Fitur Unggulan
          </span>
          <h2 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight mb-4">
            Semua yang kamu butuhkan<br className="hidden md:block" /> untuk melapor & pantau.
          </h2>
          <p className="text-slate-500 max-w-lg mx-auto text-base">
            Platform lengkap yang dirancang agar warga bisa melapor, admin bisa mengelola,
            dan masalah bisa diselesaikan lebih cepat.
          </p>
        </motion.div>

        {/* Feature grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-16">
          {features.map((f, i) => (
            <FeatureCard key={f.title} feature={f} index={i} />
          ))}
        </div>

        {/* Multiplatform banner */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6 }}
          className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-3xl p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6"
        >
          <div>
            <div className="text-blue-200 text-xs font-bold uppercase tracking-widest mb-2">Multiplatform</div>
            <h3 className="text-2xl md:text-3xl font-black text-white mb-2 tracking-tight">
              Tersedia di semua perangkat
            </h3>
            <p className="text-blue-200 text-sm max-w-md">
              Akses LaporWarga dari mana saja — browser desktop, smartphone Android, maupun iPhone.
              Satu akun untuk semua platform.
            </p>
          </div>
          <div className="flex gap-4 shrink-0">
            {platforms.map((p) => {
              const Icon = p.icon;
              return (
                <motion.div
                  key={p.label}
                  whileHover={{ scale: 1.05 }}
                  className="bg-white/10 border border-white/20 rounded-2xl p-5 text-center backdrop-blur-sm w-36"
                >
                  <Icon size={28} className="text-white mx-auto mb-2" />
                  <div className="text-white font-bold text-sm">{p.label}</div>
                  <div className="text-blue-200 text-[11px] mt-1">{p.desc}</div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

      </div>
    </section>
  );
}