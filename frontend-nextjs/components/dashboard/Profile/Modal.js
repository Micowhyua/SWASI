import { useEffect } from "react";
import { X, Camera } from "lucide-react";

export function Modal({ open, onClose, title, children }) {
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center px-0 sm:px-4">
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative bg-white sm:rounded-2xl w-full sm:max-w-md shadow-2xl z-10 max-h-[90vh] overflow-y-auto border border-slate-100">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="font-bold text-slate-800 text-base">{title}</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-slate-50 transition text-slate-400 hover:text-slate-600"
          >
            <X size={18} />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

export function Avatar({ user, size = "lg", onClick }) {
  const initials = user?.name?.charAt(0).toUpperCase() ?? "?";
  const sizeClass =
    size === "sm"
      ? "w-10 h-10 text-sm"
      : "w-20 h-20 text-2xl md:w-24 md:h-24";

  return (
    <div
      className={`relative ${sizeClass} rounded-2xl shrink-0 shadow-sm bg-slate-100 overflow-hidden group ${onClick ? "cursor-pointer" : ""}`}
      onClick={onClick}
    >
      {user?.photo_url ? (
        <img src={user.photo_url} alt={user.name} className="w-full h-full object-cover" />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center font-bold text-white">
          {initials}
        </div>
      )}
      {onClick && (
        <div className="absolute inset-0 bg-slate-900/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <Camera size={size === "sm" ? 14 : 20} className="text-white" />
        </div>
      )}
    </div>
  );
}