"use client";

import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef, useEffect, useState } from "react";
import { TrendingUp, Users, CheckCircle2, Clock3 } from "lucide-react";

function CountUp({ target, duration = 2, suffix = "" }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView || target === 0) return;
    let start = 0;
    const step = target / (duration * 60);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) {
        setDisplay(target);
        clearInterval(timer);
      } else {
        setDisplay(Math.floor(start));
      }
    }, 1000 / 60);
    return () => clearInterval(timer);
  }, [inView, target, duration]);

  return <span ref={ref}>{display.toLocaleString()}{suffix}</span>;
}

export default function StatsSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/stats`)
      .then((r) => r.json())
      .then((data) => {
        setStats(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const statsData = [
    {
      icon: Users,
      value: stats?.total_users ?? 0,
      suffix: "+",
      label: "Warga Terdaftar",
      desc: "Aktif melaporkan masalah",
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
   {
  icon: CheckCircle2,
  value: stats?.total_approved ?? 0,
  suffix: "",
  label: "Total Laporan",          // ← ganti label
  desc: "Laporan masuk dari warga", // ← ganti desc
  color: "text-emerald-600",
  bg: "bg-emerald-50",
},
    {
      icon: Clock3,
      value: stats?.avg_response_hours ?? 0,
      suffix: " jam",
      label: "Rata-rata Respons",
      desc: "Waktu penanganan laporan",
      color: "text-orange-500",
      bg: "bg-orange-50",
    },
    {
      icon: TrendingUp,
      value: stats?.satisfaction_rate ?? 0,
      suffix: "%",
      label: "Tingkat Kepuasan",
      desc: "Persentase laporan diselesaikan",
      color: "text-violet-600",
      bg: "bg-violet-50",
    },
  ];

  return (
    <section id="statistik" className="py-24 bg-[#F7F8FC]">
      <div className="max-w-6xl mx-auto px-5 md:px-8">

        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 24 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <span className="inline-block text-xs font-extrabold text-blue-600 bg-blue-50 border border-blue-100 px-4 py-1.5 rounded-full uppercase tracking-widest mb-4">
            Statistik Platform
          </span>
          <h2 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight mb-4">
            Angka yang berbicara.
          </h2>
          <p className="text-slate-500 max-w-md mx-auto">
            Ribuan warga sudah merasakan manfaat platform digital ini. Bergabunglah sekarang.
          </p>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {statsData.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.55, delay: i * 0.1 }}
                whileHover={{ y: -5, boxShadow: "0 16px 40px rgba(0,0,0,0.08)" }}
                className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm text-center cursor-default transition-shadow"
              >
                <div className={`w-12 h-12 ${stat.bg} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
                  <Icon size={22} className={stat.color} />
                </div>

                <div className={`text-3xl font-black ${stat.color} mb-1`}>
                  {loading ? (
                    <span className="inline-block w-16 h-8 bg-slate-100 rounded-lg animate-pulse" />
                  ) : (
                    <CountUp key={stat.value} target={stat.value} suffix={stat.suffix} />
                  )}
                </div>

                <div className="text-sm font-bold text-slate-800 mb-1">{stat.label}</div>
                <div className="text-xs text-slate-400">{stat.desc}</div>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
}