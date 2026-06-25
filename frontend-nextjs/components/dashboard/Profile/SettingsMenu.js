import { useState, useEffect, useRef } from "react";
import { Settings, Camera, User, Lock, LogOut } from "lucide-react";
import { Avatar } from "./Modal";

export function SettingsMenu({ user, onPhoto, onAccount, onPassword, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef();

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const action = (fn) => () => { setOpen(false); fn(); };

  const items = [
    { icon: Camera, label: "Ubah Foto Profil",     fn: onPhoto },
    { icon: User,   label: "Manajemen Akun",        fn: onAccount },
    { icon: Lock,   label: "Kredensial Keamanan",   fn: onPassword },
  ];

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="p-2 hover:bg-slate-100 rounded-xl transition text-slate-600"
        aria-label="Pengaturan"
      >
        <Settings size={20} />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-60 bg-white rounded-2xl border border-slate-100 shadow-xl overflow-hidden z-50">
          <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-50 bg-slate-50/50">
            <Avatar user={user} size="sm" />
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-800 truncate">{user?.name}</p>
              <p className="text-xs text-slate-400 truncate">{user?.email ?? user?.phone ?? "—"}</p>
            </div>
          </div>
          <div className="py-1.5">
            {items.map(({ icon: Icon, label, fn }) => (
              <button
                key={label}
                onClick={action(fn)}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-blue-600 transition-colors"
              >
                <Icon size={16} className="text-slate-400" />
                {label}
              </button>
            ))}
          </div>
          <div className="border-t border-slate-100 py-1.5">
            <button
              onClick={action(onLogout)}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
            >
              <LogOut size={16} className="text-rose-500" />
              Keluar Sesi
            </button>
          </div>
        </div>
      )}
    </div>
  );
}