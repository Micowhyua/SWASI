"use client";

import { motion } from "framer-motion";
import { Smartphone, Globe, ArrowRight, Star, Download } from "lucide-react";

export default function DownloadSection() {
  return (
    <section id="unduh" className="py-24 bg-white">
      <div className="max-w-6xl mx-auto px-5 md:px-8">
        <div className="bg-slate-900 rounded-3xl overflow-hidden relative">
          {/* Blue gradient blob */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600 opacity-20 rounded-full blur-3xl translate-x-1/3 -translate-y-1/3" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-500 opacity-15 rounded-full blur-3xl -translate-x-1/4 translate-y-1/4" />

          <div className="relative z-10 p-10 md:p-16 grid md:grid-cols-2 gap-12 items-center">

            {/* Left text */}
            <div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
              >
                <span className="inline-block text-xs font-extrabold text-blue-400 bg-blue-400/10 border border-blue-400/20 px-4 py-1.5 rounded-full uppercase tracking-widest mb-5">
                  Tersedia Sekarang
                </span>
                <h2 className="text-3xl md:text-4xl lg:text-5xl font-black text-white leading-tight tracking-tight mb-5">
                  Wujudkan Lingkungan
                  Lebih Nyaman &amp; Digital.
                </h2>
                <p className="text-slate-400 text-base leading-relaxed mb-8">
                  Platform resmi warga Sidamukti. Lapor masalah, pantau info kampung,
                  dan nikmati layanan digital kelurahan dalam satu genggaman.
                </p>

                {/* Rating */}
                <div className="flex items-center gap-2 mb-8">
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={16} className="text-yellow-400 fill-yellow-400" />
                    ))}
                  </div>
                  <span className="text-slate-400 text-sm font-semibold">4.9/5 dari 2,400+ pengguna</span>
                </div>

                {/* Platform buttons */}
                <div className="flex flex-wrap gap-3">
                  <motion.a
                    href="#"
                    whileHover={{ scale: 1.04, y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    className="flex items-center gap-3 bg-white text-slate-900 font-bold px-6 py-3.5 rounded-2xl shadow-xl text-sm hover:shadow-white/20 transition-shadow"
                  >
                    <Smartphone size={20} className="text-blue-600" />
                    <div>
                      <div className="text-[10px] text-slate-400 font-semibold leading-none mb-0.5">Download di</div>
                      <div className="text-sm font-black leading-none">Google Play</div>
                    </div>
                  </motion.a>
                  <motion.a
                    href="#"
                    whileHover={{ scale: 1.04, y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    className="flex items-center gap-3 bg-white/10 border border-white/20 text-white font-bold px-6 py-3.5 rounded-2xl text-sm hover:bg-white/15 transition"
                  >
                    <Globe size={20} className="text-blue-400" />
                    <div>
                      <div className="text-[10px] text-blue-300 font-semibold leading-none mb-0.5">Akses via</div>
                      <div className="text-sm font-black leading-none">Web Browser</div>
                    </div>
                  </motion.a>
                </div>
              </motion.div>
            </div>

            {/* Right — mini UI preview */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="flex justify-center"
            >
              <div className="relative">
                {/* Glow */}
                <div className="absolute inset-0 bg-blue-500 blur-3xl opacity-20 rounded-3xl scale-90" />

                {/* Mock form */}
                <div className="relative bg-white rounded-3xl p-6 w-72 shadow-2xl">
                  <div className="text-blue-600 font-black text-xs uppercase tracking-widest mb-1">SIDAMUKTI.</div>
                  <h3 className="text-xl font-black text-slate-900 mb-1">Buat Akun Baru</h3>
                  <p className="text-xs text-slate-400 mb-5">Lengkapi data diri Anda sebagai warga.</p>

                  {[
                    { label: "Nama Lengkap", placeholder: "Masukan Nama" },
                    { label: "Email atau No. WhatsApp", placeholder: "+62/@gmail.com" },
                    { label: "Nomor Rumah", placeholder: "Blok A No. 10" },
                  ].map((field) => (
                    <div key={field.label} className="mb-3">
                      <label className="text-[11px] font-bold text-slate-500 block mb-1">{field.label}</label>
                      <div className="w-full h-10 bg-slate-50 border border-slate-200 rounded-xl px-3 flex items-center">
                        <span className="text-xs text-slate-300">{field.placeholder}</span>
                      </div>
                    </div>
                  ))}

                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    className="w-full bg-slate-900 text-white font-bold py-3 rounded-xl text-center text-sm mt-2 cursor-pointer"
                  >
                    Daftar Sekarang
                  </motion.div>
                </div>
              </div>
            </motion.div>

          </div>
        </div>
      </div>
    </section>
  );
}