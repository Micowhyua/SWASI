"use client";

import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef } from "react";
import { UserPlus, Camera, Send, CheckCircle } from "lucide-react";

const steps = [
  {
    icon: UserPlus,
    step: "01",
    title: "Buat Akun",
    desc: "Daftarkan diri sebagai warga Sidamukti. Cukup nama, email, dan nomor rumah.",
    color: "bg-blue-600",
  },
  {
    icon: Camera,
    step: "02",
    title: "Foto & Tulis Laporan",
    desc: "Ambil foto masalah, tulis deskripsi singkat, dan tandai lokasi di peta.",
    color: "bg-indigo-600",
  },
  {
    icon: Send,
    step: "03",
    title: "Kirim Laporan",
    desc: "Tekan tombol kirim. Laporan langsung masuk ke dashboard admin kelurahan.",
    color: "bg-violet-600",
  },
  {
    icon: CheckCircle,
    step: "04",
    title: "Pantau & Selesai",
    desc: "Terima notifikasi saat laporan diproses. Masalah tertangani, warga terlayani.",
    color: "bg-emerald-600",
  },
];

export default function HowItWorksSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section id="cara-kerja" className="py-24 bg-white">
      <div className="max-w-6xl mx-auto px-5 md:px-8">

        {/* Header */}
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 24 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="inline-block text-xs font-extrabold text-blue-600 bg-blue-50 border border-blue-100 px-4 py-1.5 rounded-full uppercase tracking-widest mb-4">
            Cara Kerja
          </span>
          <h2 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight mb-4">
            4 langkah mudah melapor.
          </h2>
          <p className="text-slate-500 max-w-lg mx-auto">
            Tidak perlu repot. Cukup buka aplikasi, foto masalah, dan kirim — selesai dalam 60 detik.
          </p>
        </motion.div>

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
          {/* Connector line desktop */}
          <div className="hidden md:block absolute top-12 left-[12.5%] right-[12.5%] h-0.5 bg-gradient-to-r from-blue-200 via-indigo-200 to-emerald-200" />

          {steps.map((step, i) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.55, delay: i * 0.12, ease: "easeOut" }}
                className="flex flex-col items-center text-center relative"
              >
                <motion.div
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  transition={{ type: "spring", stiffness: 300 }}
                  className={`w-16 h-16 ${step.color} rounded-2xl flex items-center justify-center shadow-lg mb-4 relative z-10`}
                >
                  <Icon size={26} className="text-white" />
                </motion.div>
                <div className="text-[10px] font-extrabold text-slate-300 uppercase tracking-widest mb-1">
                  Langkah {step.step}
                </div>
                <h3 className="font-black text-slate-800 text-base mb-2">{step.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed max-w-[200px]">{step.desc}</p>
              </motion.div>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55, delay: 0.5 }}
          className="text-center mt-14"
        >
          <motion.a
            href="/register"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 py-4 rounded-2xl shadow-lg shadow-blue-200 transition-colors text-sm"
          >
            <UserPlus size={18} />
            Daftar & Lapor Sekarang
          </motion.a>
        </motion.div>

      </div>
    </section>
  );
}