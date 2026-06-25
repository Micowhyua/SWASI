import { useState } from "react";
import { ChevronLeft, Mail, Lock, Check } from "lucide-react";
import { Modal } from "./Modal";
import { StatusBanner, PasswordInput, OTPInput, PrimaryButton } from "./ui";
import { apiFetch, useAsyncAction } from "./api";

export function PasswordModal({ open, onClose, user, token }) {
  const [otpStep, setOtpStep] = useState(false);
  const [fields, setFields]   = useState({ oldPw: "", newPw: "", confirmPw: "", otp: "" });
  const { loading, error, success, run, setError } = useAsyncAction();

  const set = (k) => (e) => setFields((f) => ({ ...f, [k]: e.target.value }));

  const requestOTP = () =>
    run(async () => {
      await apiFetch("post", "/api/profile/request-change-password-otp", {}, token);
      setOtpStep(true);
    });

  const submit = () => {
    if (fields.newPw.length < 6) { setError("Password baru minimal 6 karakter."); return; }
    if (fields.newPw !== fields.confirmPw) { setError("Konfirmasi password tidak cocok."); return; }
    run(async () => {
      await apiFetch("post", "/api/profile/change-password", {
        old_password: fields.oldPw,
        new_password: fields.newPw,
        otp: fields.otp,
      }, token);
      setTimeout(() => { onClose(); setOtpStep(false); }, 1200);
      return "Password berhasil diperbarui!";
    });
  };

  return (
    <Modal open={open} onClose={onClose} title="Keamanan Akses">
      {otpStep && (
        <button
          onClick={() => setOtpStep(false)}
          className="flex items-center gap-1 text-sm text-blue-600 font-semibold mb-4 hover:text-blue-700 transition"
        >
          <ChevronLeft size={16} /> Kembali
        </button>
      )}
      <StatusBanner error={error} success={success} />

      {!otpStep && (
        <>
          {user?.is_google_user ? (
            <div className="p-4 rounded-xl bg-blue-50 border border-blue-100 mb-4">
              <p className="text-xs text-blue-700 leading-relaxed">
                Akun Google Anda tidak memiliki password bawaan. OTP keamanan akan dikirimkan menuju{" "}
                <strong className="font-semibold">{user?.email}</strong>.
              </p>
            </div>
          ) : (
            <PasswordInput
              label="Password Lama saat ini"
              value={fields.oldPw}
              onChange={set("oldPw")}
              placeholder="Masukkan password lama"
            />
          )}
          <PasswordInput
            label="Password Baru Keamanan"
            value={fields.newPw}
            onChange={set("newPw")}
            placeholder="Minimal 6 karakter"
          />
          <PasswordInput
            label="Konfirmasi Entri Baru"
            value={fields.confirmPw}
            onChange={set("confirmPw")}
            placeholder="Ulangi password baru"
          />
          <PrimaryButton
            loading={loading}
            onClick={user?.is_google_user ? requestOTP : submit}
            icon={user?.is_google_user ? Mail : Lock}
          >
            {user?.is_google_user ? "Kirim Kunci OTP ke Email" : "Perbarui Akses Sandi"}
          </PrimaryButton>
        </>
      )}

      {otpStep && (
        <>
          <p className="text-sm text-slate-500 mb-4">
            OTP aman dikirim ke <strong className="text-slate-800">{user?.email}</strong>.
          </p>
          <OTPInput
            value={fields.otp}
            onChange={(e) => setFields((f) => ({ ...f, otp: e.target.value.replace(/\D/g, "") }))}
          />
          <PrimaryButton loading={loading} onClick={submit} icon={Check}>
            Verifikasi &amp; Simpan
          </PrimaryButton>
        </>
      )}
    </Modal>
  );
}