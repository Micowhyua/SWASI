import { ShieldCheck } from "lucide-react";
import { Avatar } from "./Modal";

export function ProfileCard({ user, reports, onPhotoClick, onAccountClick }) {
  return (
    <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-6">
      <div className="flex flex-col items-center text-center">
        <Avatar user={user} size="lg" onClick={onPhotoClick} />
        <h2 className="text-xl font-bold text-slate-900 tracking-tight mt-4">{user?.name}</h2>
        <p className="text-xs text-slate-400 font-medium mt-1 uppercase tracking-wider">
          ID Pengguna Berizin
        </p>
      </div>

      <div className="border-t border-slate-100 pt-5 space-y-3.5">
        <div className="flex items-center justify-between text-xs text-slate-500 font-medium px-1">
          <span>Metode Otorisasi</span>
          <span className="font-bold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-md">
            {user?.is_google_user ? "Google Single-Sign" : "Kredensial Mandiri"}
          </span>
        </div>
        <div className="flex items-center justify-between text-xs text-slate-500 font-medium px-1">
          <span>Total Distribusi</span>
          <span className="font-bold text-slate-800 bg-slate-100 px-2.5 py-0.5 rounded-md">
            {reports.length} File
          </span>
        </div>
      </div>

      <button
        onClick={onAccountClick}
        className="w-full py-2 px-4 border border-slate-200 text-slate-700 font-semibold text-xs rounded-xl bg-slate-50/50 hover:bg-slate-50 transition-colors flex items-center justify-center gap-2"
      >
        <ShieldCheck size={14} className="text-slate-400" />
        Kelola Keamanan Kontak
      </button>
    </div>
  );
}