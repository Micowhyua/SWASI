"use client";

import { motion } from "framer-motion";
import { MessageSquareWarning, Heart, Mail, Phone, MapPin } from "lucide-react";
import Link from "next/link";

const footerLinks = {
  Platform: [
    { label: "Lapor Masalah", href: "/lapor" },
    { label: "Cek Status Laporan", href: "/status" },
    { label: "Peta Aduan", href: "/peta" },
    { label: "Statistik Publik", href: "/statistik" },
  ],
  Akun: [
    { label: "Masuk", href: "/login" },
    { label: "Daftar", href: "/register" },
    { label: "Profil Saya", href: "/profil" },
    { label: "Bantuan", href: "/bantuan" },
  ],
  Tentang: [
    { label: "Tentang Kami", href: "/tentang" },
    { label: "Kebijakan Privasi", href: "/privasi" },
    { label: "Syarat & Ketentuan", href: "/syarat" },
    { label: "Kontak", href: "/kontak" },
  ],
};

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-white">
      <div className="max-w-6xl mx-auto px-5 md:px-8 pt-16 pb-8">

        <div className="grid grid-cols-1 md:grid-cols-5 gap-10 mb-12">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center shadow-md">
                <MessageSquareWarning size={18} className="text-white" />
              </div>
              <span className="font-black text-xl tracking-tight">
                <span className="text-white">Lapor</span>
                <span className="text-blue-400">Warga</span>
              </span>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed mb-5 max-w-xs">
              Platform digital warga Desa Sidamukti untuk melaporkan masalah lingkungan
              secara cepat, mudah, dan transparan.
            </p>
            <div className="space-y-2">
              {[
                { icon: Mail, text: "admin@laporwarga.id" },
                { icon: Phone, text: "+62 812-3456-7890" },
                { icon: MapPin, text: "Desa Sidamukti, Cilodong, Depok" },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-2.5 text-xs text-slate-400">
                  <Icon size={14} className="text-blue-400 shrink-0" />
                  {text}
                </div>
              ))}
            </div>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([group, links]) => (
            <div key={group}>
              <div className="text-[11px] font-extrabold text-slate-500 uppercase tracking-widest mb-4">{group}</div>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-slate-400 hover:text-blue-400 transition-colors font-medium"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/10 pt-6 flex flex-col md:flex-row justify-between items-center gap-3">
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} LaporWarga — Platform Pengaduan Digital Desa Sidamukti
          </p>
          <p className="text-xs text-slate-500 flex items-center gap-1">
            Dibuat dengan <Heart size={11} className="text-red-400 fill-red-400" /> untuk warga Sidamukti
          </p>
        </div>

      </div>
    </footer>
  );
}