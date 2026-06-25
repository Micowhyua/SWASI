"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { GoogleOAuthProvider, GoogleLogin } from "@react-oauth/google";
import { motion, AnimatePresence } from "framer-motion";
import {
  User, Home, Lock, ArrowRight, CheckCircle, XCircle, AlertCircle,
  MessageSquare, ShieldCheck, Clock, Mail, Smartphone, X
} from "lucide-react";

const API = "http://localhost:5000/api/auth";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const redirectPath = (user) => {
  if (user.role === "super_admin") return "/admin/dashboard/manage-admins";
  if (user.role === "admin") {
    const isNotActive = user.onboarding_status !== "active" || !user.is_profile_complete;
    return isNotActive ? `/admin/onboarding/${user.id}` : "/admin/dashboard";
  }
  return "/dashboard";
};

const post = (path, data) => axios.post(`${API}${path}`, data).then((r) => r.data);

// ─── Custom Toast Component ───────────────────────────────────────────────────

function Toast({ message, type, onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const styles = {
    success: { bg: "bg-emerald-50 border-emerald-200", text: "text-emerald-800", icon: <CheckCircle className="text-emerald-500" size={20} /> },
    error: { bg: "bg-rose-50 border-rose-200", text: "text-rose-800", icon: <XCircle className="text-rose-500" size={20} /> },
    warning: { bg: "bg-amber-50 border-amber-200", text: "text-amber-800", icon: <AlertCircle className="text-amber-500" size={20} /> }
  }[type] || { bg: "bg-slate-50 border-slate-200", text: "text-slate-800", icon: <AlertCircle className="text-slate-500" size={20} /> };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
      className={`fixed top-6 right-6 z-[100] flex items-center gap-3 px-5 py-4 rounded-2xl border shadow-lg shadow-slate-100/50 max-w-sm ${styles.bg}`}
    >
      {styles.icon}
      <p className={`text-sm font-semibold flex-grow ${styles.text}`}>{message}</p>
      <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
        <X size={16} />
      </button>
    </motion.div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function FeatureItem({ icon, title, desc, bg, delay }) {
  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay }}
      className="flex items-start gap-4"
    >
      <div className={`p-3 rounded-xl ${bg}`}>{icon}</div>
      <div>
        <h4 className="font-bold text-slate-800 mb-1">{title}</h4>
        <p className="text-sm text-gray-500">{desc}</p>
      </div>
    </motion.div>
  );
}

function StepField({ title, desc, icon, value = "", onChange, onNext, type = "text", nextLabel = "Lanjutkan", loading = false }) {
  const ready = value.length >= 2 && !loading;
  return (
    <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} className="flex flex-col">
      <div className="mb-8">
        <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-100 shadow-sm flex items-center justify-center mb-6">
          {icon}
        </div>
        <h2 className="text-3xl font-bold text-slate-800 tracking-tight">{title}</h2>
        <p className="text-lg text-gray-500 mt-2">{desc}</p>
      </div>
      <input
        autoFocus
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && ready && onNext()}
        className="w-full px-0 py-4 bg-transparent border-b-2 border-slate-200 text-2xl outline-none focus:border-blue-600 transition-all text-slate-800"
        placeholder="Ketik jawaban Anda..."
      />
      <button
        disabled={!ready}
        onClick={onNext}
        className={`mt-12 w-full py-5 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all ${
          ready ? "bg-blue-600 text-white shadow-xl shadow-blue-100" : "bg-slate-100 text-slate-400"
        }`}
      >
        {loading ? "Memproses..." : nextLabel}
        {!loading && nextLabel === "Lanjutkan" && <ArrowRight size={20} />}
      </button>
    </motion.div>
  );
}

// ─── Forgot Password Modal ────────────────────────────────────────────────────

const FORGOT_STEPS = ["method", "otp", "reset", "success"];

function ForgotPasswordModal({ onClose, triggerToast }) {
  const [step, setStep]       = useState("method");
  const [loading, setLoading] = useState(false);
  const [identifier, setIdentifier] = useState("");
  const [method, setMethod]   = useState("email");
  const [otp, setOtp]         = useState("");
  const [pwd, setPwd]         = useState({ new: "", confirm: "" });

  const next = () => setStep((s) => FORGOT_STEPS[FORGOT_STEPS.indexOf(s) + 1]);

  const handleSendOTP = async () => {
    if (!identifier) return triggerToast("Masukkan Email atau No. HP Anda", "warning");
    setLoading(true);
    try {
      await post("/forgot-password", { identifier, method });
      triggerToast("Kode OTP berhasil dikirim!", "success");
      next();
    } catch (err) {
      triggerToast(err.response?.data?.message || "Gagal mengirim OTP", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    setLoading(true);
    try {
      await post("/verify-reset-otp", { identifier, otp });
      triggerToast("Verifikasi OTP sukses!", "success");
      next();
    } catch (err) {
      triggerToast(err.response?.data?.message || "OTP salah", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (pwd.new.length < 8) return triggerToast("Password minimal 8 karakter", "warning");
    if (pwd.new !== pwd.confirm) return triggerToast("Konfirmasi password tidak cocok", "warning");
    setLoading(true);
    try {
      await post("/reset-password", { identifier, newPassword: pwd.new });
      next(); 
      setTimeout(onClose, 3000);
    } catch {
      triggerToast("Gagal memperbarui kata sandi", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 backdrop-blur-lg p-4"
    >
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        className="bg-white w-full max-w-lg rounded-[32px] shadow-2xl p-10 relative"
      >
        <button onClick={onClose} className="absolute top-6 right-6 text-gray-400 hover:text-slate-800 text-xl">✕</button>

        <AnimatePresence mode="wait">
          {step === "method" && (
            <motion.div key="method" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <h2 className="text-3xl font-bold text-slate-800 mb-2">Lupa Kata Sandi?</h2>
              <p className="text-gray-500 mb-8">Pilih metode pengiriman kode verifikasi.</p>
              <div className="space-y-4 mb-8">
                <input
                  type="text"
                  placeholder="Masukkan Email atau No. HP"
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 text-xl font-medium"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                />
                <div className="flex gap-4">
                  {[
                    { value: "email", icon: <Mail size={20} />, label: "Email" },
                    { value: "phone", icon: <Smartphone size={20} />, label: "WhatsApp" },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => setMethod(opt.value)}
                      className={`flex-1 p-4 rounded-2xl border-2 flex items-center justify-center gap-2 font-bold transition-all ${
                        method === opt.value ? "border-blue-600 bg-blue-50 text-blue-600" : "border-slate-100 text-slate-400 bg-slate-50"
                      }`}
                    >
                      {opt.icon} {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              <button
                onClick={handleSendOTP}
                disabled={loading || !identifier}
                className="w-full py-5 bg-blue-600 text-white rounded-2xl font-bold text-lg shadow-xl shadow-blue-100 disabled:bg-slate-200 disabled:text-slate-400 flex items-center justify-center gap-2"
              >
                {loading ? "Mengirim..." : "Kirim Kode OTP"} <ArrowRight size={20} />
              </button>
            </motion.div>
          )}

          {step === "otp" && (
            <StepField
              key="otp"
              title="Verifikasi Kode"
              desc={`Masukkan 6 digit kode yang dikirim ke ${identifier}`}
              icon={<ShieldCheck className="text-blue-600" />}
              value={otp}
              onChange={setOtp}
              onNext={handleVerifyOTP}
              loading={loading}
            />
          )}

          {step === "reset" && (
            <motion.div key="reset" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
              <div>
                <h2 className="text-3xl font-bold text-slate-800">Kata Sandi Baru</h2>
                <p className="text-gray-500 mt-2 text-lg">Buat kata sandi yang aman dan mudah diingat.</p>
              </div>
              <div className="space-y-4">
                <input
                  type="password" placeholder="Kata Sandi Baru (Min. 8 Karakter)"
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 text-lg"
                  value={pwd.new} onChange={(e) => setPwd((p) => ({ ...p, new: e.target.value }))}
                />
                <input
                  type="password" placeholder="Konfirmasi Kata Sandi Baru"
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 text-lg"
                  value={pwd.confirm} onChange={(e) => setPwd((p) => ({ ...p, confirm: e.target.value }))}
                />
              </div>
              <button
                onClick={handleResetPassword}
                disabled={loading || pwd.new.length < 8}
                className="w-full py-5 bg-slate-900 text-white rounded-2xl font-bold text-lg disabled:opacity-40"
              >
                {loading ? "Menyimpan..." : "Perbarui Kata Sandi"}
              </button>
            </motion.div>
          )}

          {step === "success" && (
            <motion.div key="success" initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="text-center py-10">
              <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle size={56} />
              </div>
              <h2 className="text-3xl font-bold text-slate-800">Berhasil Diperbarui!</h2>
              <p className="text-gray-500 mt-4 text-lg">Silakan login kembali menggunakan kata sandi baru Anda.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}

// ─── Google Onboarding Modal ──────────────────────────────────────────────────

function OnboardingModal({ tempUser, onDone, triggerToast }) {
  const [step, setStep]       = useState("welcome");
  const [loading, setLoading] = useState(false);
  const [form, setForm]       = useState({ name: tempUser?.name ?? "", nomor_rumah: "", password: "" });

  const set = (key) => (val) => setForm((f) => ({ ...f, [key]: val }));

  const finalize = async () => {
    setLoading(true);
    try {
      const data = await post("/complete-onboarding", { userId: tempUser.id, ...form });
      onDone({ 
        ...tempUser, 
        ...form, 
        role: data.user?.role ?? tempUser.role,
        onboarding_status: "active", 
        is_profile_complete: true 
      });
      setStep("success");
    } catch {
      triggerToast("Gagal menyimpan data.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-lg p-4"
    >
      <motion.div
        initial={{ scale: 0.85, opacity: 0, y: 30 }} animate={{ scale: 1, opacity: 1, y: 0 }}
        className="bg-white w-full max-w-lg rounded-[32px] shadow-2xl overflow-hidden p-10"
      >
        <AnimatePresence mode="wait">
          {step === "welcome" && (
            <motion.div key="welcome" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-6">
              <div className="w-24 h-24 bg-blue-600 rounded-3xl flex items-center justify-center mx-auto mb-8 text-white">
                <User size={48} />
              </div>
              <h2 className="text-3xl font-black text-slate-800">Halo, {tempUser?.name}!</h2>
              <p className="text-gray-500 mt-4 text-lg">Hanya beberapa langkah lagi untuk bergabung.</p>
              <button onClick={() => setStep("name")} className="mt-10 bg-slate-900 text-white px-10 py-4 rounded-2xl font-bold">
                Lengkapi Profil
              </button>
            </motion.div>
          )}

          {step === "name" && (
            <StepField
              key="name" title="Siapa nama lengkap Anda?" desc="Akan ditampilkan pada laporan Anda."
              icon={<User className="text-blue-600" />} value={form.name}
              onChange={set("name")} onNext={() => setStep("address")}
            />
          )}

          {step === "address" && (
            <StepField
              key="address" title="Berapa nomor rumah Anda?" desc="Contoh: Blok C-12 atau No. 45"
              icon={<Home className="text-green-600" />} value={form.nomor_rumah}
              onChange={set("nomor_rumah")}
              onNext={() => setStep("password")}
            />
          )}

          {step === "password" && (
            <StepField
              key="password" title="Buat kata sandi akun" desc="Agar Anda bisa login tanpa Google nantinya."
              icon={<Lock className="text-amber-600" />} type="password" value={form.password}
              onChange={set("password")} onNext={finalize} nextLabel="Selesaikan" loading={loading}
            />
          )}

          {step === "success" && (
            <motion.div key="success" className="text-center py-10">
              <CheckCircle size={80} className="text-green-500 mx-auto mb-6" />
              <h2 className="text-3xl font-bold text-slate-800">Siap Digunakan!</h2>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}

// ─── Inner Login Content (Untuk Mencegah Re-render loop Provider) ───────────

function LoginContent() {
  const router = useRouter();
  const [loading, setLoading]             = useState(false);
  const [credentials, setCredentials]     = useState({ identifier: "", password: "" });
  const [showForgot, setShowForgot]       = useState(false);
  const [onboardingUser, setOnboardingUser] = useState(null);
  const [isMounted, setIsMounted]         = useState(false);
  const [toast, setToast] = useState({ show: false, message: "", type: "success" });

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
  };

  const fullText = "Satu pintu untuk aspirasi dan pengaduan Anda.";
  const [typedText, setTypedText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    let timer;
    const handleType = () => {
      if (!isDeleting) {
        setTypedText(fullText.substring(0, typedText.length + 1));
        if (typedText === fullText) {
          timer = setTimeout(() => setIsDeleting(true), 2500);
          return;
        }
      } else {
        setTypedText(fullText.substring(0, typedText.length - 1));
        if (typedText === "") {
          setIsDeleting(false);
          return;
        }
      }
      const speed = isDeleting ? 30 : 60;
      timer = setTimeout(handleType, speed);
    };
    timer = setTimeout(handleType, 60);
    return () => clearTimeout(timer);
  }, [typedText, isDeleting]);

// Di login page (document 1):
const saveAndRedirect = (token, user) => {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
  const targetPath = redirectPath(user);
  window.location.href = targetPath; // ← hard redirect, bukan router.push
};

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await post("/login", credentials);
      
      const isUnverified = 
        data.user?.is_verified === 0 || 
        data.user?.is_verified === "0" || 
        data.user?.is_verified === false;

      // Filter: Hanya blokir role "user" biasa jika belum diverifikasi RT. 
      // Admin / Super Admin buatan admin tidak boleh diblokir oleh pengecekan ini.
      if (data.user && data.user.role === "user" && isUnverified) {
        showToast("Akun Anda sedang dalam antrean verifikasi oleh Admin. Silakan hubungi RT/RW setempat.", "warning");
        setLoading(false);
        return;
      }

      showToast("Login berhasil, mengalihkan...", "success");
      saveAndRedirect(data.token, data.user);
    } catch (err) {
      const serverMessage = err.response?.data?.message || "";
      if (serverMessage.toLowerCase().includes("verifikasi") || serverMessage.toLowerCase().includes("verify")) {
        showToast("Akun Anda belum diverifikasi oleh Admin. Silakan hubungi RT/RW setempat.", "warning");
      } else {
        showToast(serverMessage || "Login gagal, silakan periksa data Anda.", "error");
      }
    } finally {
      setLoading(false);
    }
  };

 const handleGoogleSuccess = async ({ credential }) => {
  setLoading(true);
  try {
    const data = await post("/google", { token: credential });
    if (data.isNewUser) {
      localStorage.setItem("token", data.token);
      setOnboardingUser(data.user);
      showToast("Autentikasi Google sukses! Selesaikan profil Anda.", "success");
    } else {
      // Perbaikan: gunakan pengecekan yang sama dengan handleLogin
      const isUnverified =
        data.user?.is_verified === 0 ||
        data.user?.is_verified === "0" ||
        data.user?.is_verified === false;

      if (data.user?.role === "user" && isUnverified) {
        showToast("Login Google berhasil, namun akun Anda masih dalam antrean verifikasi.", "warning");
        setLoading(false);
        return;
      }
      showToast("Berhasil masuk dengan Google.", "success");
      saveAndRedirect(data.token, data.user);
    }
  } catch {
    showToast("Autentikasi Google gagal.", "error");
  } finally {
    setLoading(false);
  }
};

  const handleOnboardingDone = (updatedUser) => {
    showToast("Profil berhasil disimpan!", "success");
    setTimeout(() => {
      saveAndRedirect(localStorage.getItem("token"), updatedUser);
    }, 2000);
  };

  const blurred = onboardingUser || showForgot;

  return (
    <div className="relative min-h-screen w-full bg-white flex overflow-hidden font-sans text-slate-900">
      
      {/* Toast Container */}
      <AnimatePresence>
        {toast.show && (
          <Toast 
            message={toast.message} 
            type={toast.type} 
            onClose={() => setToast((t) => ({ ...t, show: false }))} 
          />
        )}
      </AnimatePresence>

      {/* Left — Branding */}
      <motion.div 
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className={`hidden md:flex w-1/2 flex-col justify-center px-20 transition-all duration-700 ${blurred ? "blur-md scale-95" : ""}`}
      >
         <span className="font-black text-4xl tracking-tight">
              <span className="text-slate-900">SWA</span>
              <span className="text-blue-600">SI</span>
            </span>
        <div className="min-h-[80px] mb-4 flex items-center">
          <h2 className="text-3xl font-bold text-slate-800 leading-tight border-r-4 border-blue-600 pr-1 animated-cursor">
            {typedText}
          </h2>
        </div>
        <p className="text-gray-500 mb-12 max-w-md leading-relaxed">
          Platform digital untuk memudahkan warga Desa Sidamukti melaporkan masalah lingkungan secara cepat dan transparan.
        </p>
        <div className="space-y-8">
          <FeatureItem icon={<MessageSquare className="text-blue-600" />} title="Lapor Mudah"     desc="Kirim laporan hanya dalam hitungan detik."    bg="bg-blue-50" delay={0.2} />
          <FeatureItem icon={<ShieldCheck   className="text-green-600" />} title="Privasi Terjaga" desc="Data pelapor aman dan terlindungi sistem."    bg="bg-green-50" delay={0.4} />
          <FeatureItem icon={<Clock         className="text-orange-600" />} title="Pantau Real-time" desc="Dapatkan notifikasi progres laporan Anda."  bg="bg-orange-50" delay={0.6} />
        </div>
      </motion.div>

      {/* Right — Login form */}
      <div className={`w-full md:w-1/2 flex items-center justify-center bg-slate-50 transition-all duration-700 ${blurred ? "blur-md scale-95" : ""}`}>
        <motion.div 
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6, ease: "easeOut", delay: 0.1 }}
          className="w-full max-w-md p-8 bg-white border border-gray-200 rounded-xl shadow-sm"
        >
          <form onSubmit={handleLogin} className="space-y-4 mb-8">
            <input
              type="text" placeholder="Email atau No. HP" required
              className="w-full p-3 border border-gray-300 rounded-md outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              value={credentials.identifier}
              onChange={(e) => setCredentials((c) => ({ ...c, identifier: e.target.value }))}
            />
            <input
              type="password" placeholder="Kata sandi" required
              className="w-full p-3 border border-gray-300 rounded-md outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              value={credentials.password}
              onChange={(e) => setCredentials((c) => ({ ...c, password: e.target.value }))}
            />
            <motion.button 
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              type="submit" 
              disabled={loading} 
              className="w-full py-3 bg-blue-600 text-white font-bold rounded-md hover:bg-blue-700 disabled:bg-blue-300 transition-all shadow-md hover:shadow-blue-200"
            >
              {loading ? "Memproses..." : "Masuk"}
            </motion.button>
          </form>

          <div className="relative flex py-4 items-center text-xs text-gray-400 font-bold tracking-widest uppercase">
            <div className="flex-grow border-t border-gray-200" />
            <span className="mx-4">atau</span>
            <div className="flex-grow border-t border-gray-200" />
          </div>

          <div className="flex justify-center mb-6">
            {isMounted && (
              <GoogleLogin onSuccess={handleGoogleSuccess} shape="pill" text="continue_with" />
            )}
          </div>

          <div className="text-center space-y-4">
            <button onClick={() => setShowForgot(true)} className="text-blue-600 text-sm font-semibold hover:underline">
              Lupa kata sandi?
            </button>
            <div className="pt-8 border-t border-gray-100">
              <p className="text-sm text-gray-600">
                Belum punya akun? <a href="/register" className="text-blue-600 font-bold">Daftar</a>
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {showForgot && <ForgotPasswordModal key="forgot" onClose={() => setShowForgot(false)} triggerToast={showToast} />}
      </AnimatePresence>

      <AnimatePresence>
        {onboardingUser && (
          <OnboardingModal key="onboarding" tempUser={onboardingUser} onDone={handleOnboardingDone} triggerToast={showToast} />
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Main Export Wrapped Safely ──────────────────────────────────────────────

export default function LoginPage() {
  return (
    <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID}>
      <LoginContent />
    </GoogleOAuthProvider>
  );
}