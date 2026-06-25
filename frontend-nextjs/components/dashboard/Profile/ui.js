import { useState } from "react";
import { AlertCircle, CheckCircle2, Eye, EyeOff } from "lucide-react";

export function StatusBanner({ error, success }) {
  if (!error && !success) return null;
  const isError = !!error;
  return (
    <div
      className={`flex items-start gap-2.5 p-3.5 rounded-xl border text-sm mb-4 font-medium
        ${isError
          ? "bg-rose-50 text-rose-700 border-rose-100"
          : "bg-emerald-50 text-emerald-700 border-emerald-100"
        }`}
    >
      {isError
        ? <AlertCircle size={16} className="mt-0.5 shrink-0" />
        : <CheckCircle2 size={16} className="mt-0.5 shrink-0" />}
      <span>{error || success}</span>
    </div>
  );
}

export function PasswordInput({ label, value, onChange, placeholder }) {
  const [show, setShow] = useState(false);
  return (
    <div className="mb-4">
      {label && (
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        <input
          type={show ? "text" : "password"}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="w-full px-4 py-2.5 pr-11 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 bg-slate-50/50 transition-all text-slate-800"
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          className="absolute right-3.5 text-slate-400 hover:text-slate-600 transition"
        >
          {show ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
    </div>
  );
}

export function TextInput({ label, type = "text", value, onChange, placeholder }) {
  return (
    <div className="mb-4">
      {label && (
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
          {label}
        </label>
      )}
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 bg-slate-50/50 transition-all text-slate-800"
      />
    </div>
  );
}

export function OTPInput({ value, onChange }) {
  return (
    <div className="mb-4">
      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
        Kode OTP
      </label>
      <input
        type="text"
        inputMode="numeric"
        maxLength={6}
        value={value}
        onChange={onChange}
        placeholder="••••••"
        className="w-full px-4 py-3 rounded-xl border border-slate-200 text-center text-2xl font-bold tracking-[0.4em] focus:outline-none focus:ring-2 focus:ring-blue-600 bg-slate-50 text-slate-800"
      />
      <p className="text-xs text-slate-400 mt-2 text-center">Berlaku selama 5 menit</p>
    </div>
  );
}

export function PrimaryButton({ loading, onClick, icon: Icon, children, variant = "primary" }) {
  const styles = {
    primary: "bg-blue-600 hover:bg-blue-700 text-white shadow-sm shadow-blue-100",
    danger:  "bg-rose-500 hover:bg-rose-600 text-white shadow-sm shadow-rose-100",
    ghost:   "bg-slate-100 hover:bg-slate-200 text-slate-800",
  };
  return (
    <button
      onClick={onClick}
      disabled={loading}
      className={`w-full py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-60 transform active:scale-[0.98] ${styles[variant]}`}
    >
      {loading
        ? <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
        : <>{Icon && <Icon size={16} />}{children}</>}
    </button>
  );
}