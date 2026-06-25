"use client";

import { useRouter } from "next/navigation";
import { Home, ShieldCheck, User, LogOut } from "lucide-react";
import { Avatar } from "../dashboard/Profile/Modal"; // sesuaikan path

export default function Sidebar({ user, isAdmin, onLogout }) {
  const router = useRouter();

  return (
    <div className="hidden md:flex flex-col w-64 p-6 fixed h-screen bg-[#F8FAFC] border-r border-gray-200">
      {/* Logo */}
      <div className="flex items-center gap-3 mb-10">
        <span className="font-black text-2xl tracking-tight">
          <span className="text-slate-900">SWA</span>
          <span className="text-blue-600">SI</span>
        </span>
      </div>

      {/* Nav */}
      <nav className="flex flex-col gap-2 flex-1">
        <button
          onClick={() => router.push("/dashboard")}
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-700 font-medium transition-all hover:bg-gray-100 hover:text-black"
        >
          <Home size={20} />
          <span>Beranda</span>
        </button>

        {isAdmin ? (
          <button
            onClick={() => router.push("/admin/dashboard")}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-700 font-medium transition-all hover:bg-red-50 hover:text-red-600"
          >
            <ShieldCheck size={20} />
            <span>Panel Admin</span>
          </button>
        ) : (
          <button
            onClick={() => router.push("/profile")}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-700 font-medium transition-all hover:bg-gray-100 hover:text-black"
          >
            <User size={20} />
            <span>Profil</span>
          </button>
        )}
      </nav>

      {/* Tombol buat laporan */}
      <button
        onClick={() => router.push("/dashboard/create")}
        className="w-full bg-blue-600 text-white font-bold py-4 rounded-full shadow-lg hover:shadow-indigo-200 hover:bg-blue-700 transition-all mt-auto mb-4 active:scale-95"
      >
        + Buat Laporan
      </button>

      {/* User info */}
      <div
        className="flex items-center gap-3 p-3 hover:bg-gray-100 rounded-2xl cursor-pointer"
        onClick={() => router.push("/profile")}
      >
        {/* ✅ Reuse Avatar, size="sm" agar pas 40x40 */}
        <Avatar user={user} size="sm" />
        <div className="flex-1 truncate">
          <p className="font-bold text-sm text-gray-900">{user?.name}</p>
          <button
            onClick={(e) => { e.stopPropagation(); onLogout(); }}
            className="text-red-500 text-xs font-bold flex items-center gap-1"
          >
            <LogOut size={12} /> Keluar
          </button>
        </div>
      </div>
    </div>
  );
}