"use client";

import { motion } from "framer-motion";
import { Star, Quote } from "lucide-react";

const testimonials = [
  {
    name: "Budi Santoso",
    role: "Warga RT 03",
    initials: "BS",
    rating: 5,
    text: "Sangat membantu! Laporan jalan berlubang di depan gang saya langsung ditangani dalam 2 hari. Luar biasa responsifnya.",
    color: "from-blue-500 to-blue-700",
  },
  {
    name: "Siti Rahayu",
    role: "Warga RT 07",
    initials: "SR",
    rating: 5,
    text: "Aplikasinya mudah dipakai, foto dan lokasi otomatis ter-tag. Sudah pakai 3 bulan dan laporan saya semua diproses.",
    color: "from-emerald-500 to-emerald-700",
  },
  {
    name: "Ahmad Fauzi",
    role: "Warga RT 12",
    initials: "AF",
    rating: 5,
    text: "Akhirnya ada platform resmi. Sebelumnya cuma bisa WhatsApp ke RT, sekarang langsung tercatat di sistem kelurahan.",
    color: "from-violet-500 to-violet-700",
  },
];

export default function TestimonialsSection() {
  return (
    <section className="py-24 bg-white">
      <div className="max-w-6xl mx-auto px-5 md:px-8">

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <span className="inline-block text-xs font-extrabold text-blue-600 bg-blue-50 border border-blue-100 px-4 py-1.5 rounded-full uppercase tracking-widest mb-4">
            Kata Warga
          </span>
          <h2 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight mb-4">
            Dipercaya ribuan warga.
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.55, delay: i * 0.1 }}
              whileHover={{ y: -6, boxShadow: "0 20px 40px rgba(0,0,0,0.07)" }}
              className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm cursor-default transition-shadow"
            >
              <Quote size={20} className="text-blue-200 mb-4" />
              <p className="text-sm text-slate-600 leading-relaxed mb-6">"{t.text}"</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 bg-gradient-to-br ${t.color} rounded-xl flex items-center justify-center text-white font-black text-sm shadow-sm`}>
                    {t.initials}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-800">{t.name}</div>
                    <div className="text-xs text-slate-400">{t.role}</div>
                  </div>
                </div>
                <div className="flex">
                  {[...Array(t.rating)].map((_, j) => (
                    <Star key={j} size={13} className="text-yellow-400 fill-yellow-400" />
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}