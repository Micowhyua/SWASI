import { useState } from "react";
import { ChevronLeft, Mail, Phone, Check } from "lucide-react";
import { Modal } from "./Modal";
import { StatusBanner, TextInput, OTPInput, PrimaryButton } from "./ui";
import { apiFetch, useAsyncAction } from "./api";

const TITLES = {
  main:           "Informasi Hubungan",
  "add-email":    "Tambah email",
  "add-phone":    "Tambah nomor HP",
  "verify-email": "Verifikasi email",
  "verify-phone": "Verifikasi nomor HP",
};

export function AccountModal({ open, onClose, user, token, onUpdated }) {
  const [view, setView]   = useState("main");
  const [input, setInput] = useState("");
  const [otp, setOtp]     = useState("");
  const { loading, error, success, run } = useAsyncAction();

  const reset = () => { setInput(""); setOtp(""); };
  const goTo  = (v) => { reset(); setView(v); };

  const handleRequest = (type) =>
    run(async () => {
      const isEmail = type === "email";
      await apiFetch(
        "post",
        `/api/profile/request-add-${type}`,
        isEmail ? { new_email: input } : { new_phone: input },
        token
      );
      setView(`verify-${type}`);
    });

  const handleVerify = (type) =>
    run(async () => {
      const isEmail = type === "email";
      const { data } = await apiFetch(
        "post",
        `/api/profile/verify-add-${type}`,
        { [isEmail ? "new_email" : "new_phone"]: input, otp },
        token
      );
      onUpdated(isEmail ? { email: data.email } : { phone: data.phone });
      return isEmail ? "Email berhasil ditambahkan!" : "Nomor HP berhasil ditambahkan!";
    });

  return (
    <Modal open={open} onClose={onClose} title={TITLES[view]}>
      {view !== "main" && (
        <button
          onClick={() => goTo("main")}
          className="flex items-center gap-1 text-sm text-blue-600 font-semibold mb-4 hover:text-blue-700 transition"
        >
          <ChevronLeft size={16} /> Kembali
        </button>
      )}
      <StatusBanner error={error} success={success} />

      {view === "main" && (
        <div className="space-y-3">
          {[
            { key: "email", label: "Alamat Email",   icon: Mail,  addView: "add-email",  value: user?.email },
            { key: "phone", label: "Nomor Telepon",  icon: Phone, addView: "add-phone",  value: user?.phone },
          ].map(({ key, label, icon: Icon, addView, value }) => (
            <div
              key={key}
              className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-100"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white rounded-lg border border-slate-100 text-blue-600">
                  <Icon size={18} className="shrink-0" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">{label}</p>
                  <p className="text-sm text-slate-800 font-medium mt-0.5">
                    {value ?? <span className="text-slate-400 font-normal italic">Belum diatur</span>}
                  </p>
                </div>
              </div>
              {value ? (
                <span className="flex items-center gap-1 text-xs text-emerald-600 font-semibold bg-emerald-50 px-2.5 py-1 rounded-full">
                  <Check size={12} /> Aktif
                </span>
              ) : (
                <button
                  onClick={() => goTo(addView)}
                  className="text-xs font-bold text-blue-600 hover:text-blue-700 bg-white border border-slate-200 px-3 py-1.5 rounded-lg shadow-sm transition"
                >
                  Tambah
                </button>
              )}
            </div>
          ))}
          <div className="p-3.5 rounded-xl bg-blue-50/50 border border-blue-100/60 text-center">
            <p className="text-xs text-blue-700 font-semibold">
              {user?.is_google_user
                ? "🔗 Akun terhubung dengan Google Auth"
                : "📱 Metode masuk: Email / Nomor HP"}
            </p>
          </div>
        </div>
      )}

      {(view === "add-email" || view === "add-phone") && (() => {
        const isEmail = view === "add-email";
        return (
          <>
            <p className="text-sm text-slate-500 mb-4 leading-relaxed">
              {isEmail
                ? "Kode verifikasi OTP akan dikirim langsung ke alamat email baru Anda."
                : "Kode verifikasi OTP akan dikirim melalui WhatsApp ke nomor aktif Anda."}
            </p>
            {isEmail ? (
              <TextInput
                label="Alamat email baru"
                type="email"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="contoh@email.com"
              />
            ) : (
              <TextInput
                label="Nomor HP (WhatsApp)"
                type="tel"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="08xxxxxxxxxx"
              />
            )}
            <PrimaryButton
              loading={loading}
              onClick={() => handleRequest(isEmail ? "email" : "phone")}
              icon={isEmail ? Mail : Phone}
            >
              Kirim OTP
            </PrimaryButton>
          </>
        );
      })()}

      {(view === "verify-email" || view === "verify-phone") && (() => {
        const isEmail = view === "verify-email";
        return (
          <>
            <p className="text-sm text-slate-500 mb-4">
              OTP telah dikirim ke <strong className="text-slate-800">{input}</strong>.
            </p>
            <OTPInput
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            />
            <PrimaryButton
              loading={loading}
              onClick={() => handleVerify(isEmail ? "email" : "phone")}
              icon={Check}
            >
              Verifikasi &amp; Simpan
            </PrimaryButton>
          </>
        );
      })()}
    </Modal>
  );
}