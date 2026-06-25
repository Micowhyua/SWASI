// components/admin/dashboard/Sidebar.jsx
"use client";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  FileText,
  Users,
  MessageSquareMore,
  LogOut,
} from "lucide-react";
import { useRouter } from "next/navigation";

const sidebarVariants = {
  hidden: { x: -80, opacity: 0 },
  visible: {
    x: 0,
    opacity: 1,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  },
};

const navItemVariants = {
  hidden: { x: -20, opacity: 0 },
  visible: (i) => ({
    x: 0,
    opacity: 1,
    transition: { duration: 0.4, delay: 0.3 + i * 0.08, ease: "easeOut" },
  }),
};

export function Sidebar({ activeTab, onTabChange, user }) {
  const router = useRouter();

  const handleLogout = () => {
    if (confirm("Apakah anda ingin keluar?")) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      router.push("/login");
    }
  };

  const navItems = [
    { key: "reports", label: "Laporan Warga", icon: <FileText size={20} />, alwaysShow: true },
    ...(user?.role === "super_admin"
      ? [{ key: "admins", label: "Daftar Admin", icon: <Users size={20} />, alwaysShow: true }]
      : []),
  ];

  return (
    <motion.aside
      variants={sidebarVariants}
      initial="hidden"
      animate="visible"
      className="w-64 flex-shrink-0 bg-white border-r border-slate-200 p-6 flex flex-col gap-8 shadow-sm h-full"
    >
      {/* Logo */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        className="flex items-center gap-2 text-blue-600 font-black text-2xl italic tracking-tighter"
      >
        <LayoutDashboard size={32} strokeWidth={3} />
        <span>ADMIN</span>
          <span className="font-black text-2xl tracking-tight">
              <span className="text-slate-900">SWA</span>
              <span className="text-blue-600">SI</span>
            </span>
      </motion.div>

      {/* Nav */}
      <nav className="flex flex-col gap-2 flex-1">
        {navItems.map((item, i) => (
          <motion.button
            key={item.key}
            custom={i}
            variants={navItemVariants}
            initial="hidden"
            animate="visible"
            onClick={() => onTabChange(item.key)}
            className={`flex items-center gap-3 p-3 rounded-2xl font-bold transition ${
              activeTab === item.key
                ? "bg-blue-50 text-blue-600 shadow-sm shadow-blue-100"
                : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            {item.icon}
            {item.label}
          </motion.button>
        ))}

        {/* Chat Queue Button */}
        <motion.button
          custom={navItems.length}
          variants={navItemVariants}
          initial="hidden"
          animate="visible"
          onClick={() => router.push("/admin/chat")}
          className="flex items-center gap-3 text-slate-500 hover:bg-slate-50 p-3 rounded-2xl font-medium transition"
        >
          <MessageSquareMore size={20} />
          Antrean Chat
        </motion.button>
      </nav>

      {/* Logout */}
      <motion.button
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.6 }}
        onClick={handleLogout}
        className="flex items-center gap-3 text-red-500 hover:bg-red-50 p-3 rounded-2xl font-bold transition border border-transparent hover:border-red-100"
      >
        <LogOut size={20} />
        Keluar Panel
      </motion.button>
    </motion.aside>
  );
}