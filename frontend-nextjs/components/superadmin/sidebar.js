import { motion } from "framer-motion";
import { ShieldCheck, Shield, Users, ChevronRight, LogOut } from "lucide-react";

export default function Sidebar({ activeTab, onTabChange, user, onLogout }) {
  const navItems = [
    { id: "admin", label: "Admin & Staff", icon: Shield },
    { id: "user",  label: "Warga / Users", icon: Users  },
  ];

  return (
    <motion.aside
      initial={{ x: -80, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="w-64 shrink-0 bg-white border-r border-slate-100 flex flex-col h-screen sticky top-0 shadow-sm"
    >
      {/* Logo */}
      <div className="p-6 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center shadow-md">
            <ShieldCheck size={18} className="text-white" />
          </div>
          <div>
            <div className="font-black text-sm tracking-tight text-slate-800">SUPER ADMIN</div>
            <div className="text-[10px] text-blue-500 font-semibold">Management Panel</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-4 space-y-1">
        <div className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest px-3 mb-3">
          Menu Utama
        </div>
        {navItems.map(({ id, label, icon: Icon }) => (
          <motion.button
            key={id}
            onClick={() => onTabChange(id)}
            whileHover={{ x: 3 }}
            whileTap={{ scale: 0.97 }}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              activeTab === id
                ? "bg-blue-600 text-white shadow-md shadow-blue-200"
                : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
            }`}
          >
            <Icon size={17} />
            <span className="flex-1 text-left">{label}</span>
            {activeTab === id && <ChevronRight size={14} className="opacity-60" />}
          </motion.button>
        ))}
      </nav>

      {/* User + Logout */}
      <div className="p-4 border-t border-slate-100">
        {user && (
          <div className="flex items-center gap-3 mb-3 px-2 py-2 bg-slate-50 rounded-xl">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white font-bold text-xs shadow-sm">
              {(user.name || user.email || "S").charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-700 truncate">{user.name || "Super Admin"}</div>
              <div className="text-[10px] text-slate-400 truncate">{user.email}</div>
            </div>
          </div>
        )}
        <motion.button
          onClick={onLogout}
          whileTap={{ scale: 0.96 }}
          className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-red-500 hover:bg-red-50 transition-all"
        >
          <LogOut size={16} />
          Keluar Panel
        </motion.button>
      </div>
    </motion.aside>
  );
}