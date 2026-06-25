"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import Swal from "sweetalert2";
import {
  User, Mail, Phone, Lock, CheckCircle, ArrowRight, ArrowLeft,
  ShieldCheck, Upload, Loader2, Eye, EyeOff, Home
} from "lucide-react";

const API_URL = "http://localhost:5000/api";

const Toast = Swal.mixin({
  customClass: {
    popup: 'rounded-3xl font-sans text-slate-800',
    confirmButton: 'bg-blue-600 text-white px-6 py-2.5 rounded-xl font-bold text-sm mx-2 tracking-wide hover:bg-blue-700 transition outline-none border-0',
    cancelButton: 'bg-slate-100 text-slate-600 px-6 py-2.5 rounded-xl font-bold text-sm mx-2 tracking-wide hover:bg-slate-200 transition outline-none border-0'
  },
  buttonsStyling: false
});

// ─── Helper: normalize nomor HP ke format 628xx ──────────────────────────────
const normalizePhone = (raw) => {
  if (!raw) return '';
  let phone = raw.toString().trim().replace(/\D/g, '');
  if (phone.startsWith('0')) return '62' + phone.slice(1);
  if (phone.startsWith('8')) return '62' + phone;
  return phone;
};

// ─────────────────────────────────────────────────────────────────────────────
// GUARD: Proteksi Halaman
// ─────────────────────────────────────────────────────────────────────────────
function useAdminOnboardingGuard() {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    if (!token || user.role !== "admin") {
      router.replace("/login");
      return;
    }

    if (user.is_profile_complete == 1 || user.is_profile_complete === true) {
  router.replace("/admin/dashboard");
  return;
}

    setReady(true);
  }, [router]);

  return ready;
}

// ─── OTP Input Component ──────────────────────────────────────────────────────
function OTPInput({ value, onChange }) {
  const inputs = useRef([]);
  const digits = value.split("").concat(Array(6).fill("")).slice(0, 6);

  const handleKey = (i, e) => {
    if (e.key === "Backspace" && !digits[i] && i > 0) inputs.current[i - 1]?.focus();
    if (e.key === "ArrowLeft" && i > 0) inputs.current[i - 1]?.focus();
    if (e.key === "ArrowRight" && i < 5) inputs.current[i + 1]?.focus();
  };

  const handleChange = (i, v) => {
    const clean = v.replace(/\D/g, "").slice(-1);
    const arr = [...digits];
    arr[i] = clean;
    onChange(arr.join(""));
    if (clean && i < 5) inputs.current[i + 1]?.focus();
  };

  return (
    <div className="flex gap-2 sm:gap-3 justify-center my-6">
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => (inputs.current[i] = el)}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={d}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKey(i, e)}
          className="w-10 h-12 sm:w-12 sm:h-14 rounded-xl border-2 text-center text-xl font-bold outline-none transition
            border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-gray-800"
        />
      ))}
    </div>
  );
}

function Step({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
      className="w-full"
    >
      {children}
    </motion.div>
  );
}

const STEPS = ["Profil", "Email", "WhatsApp", "Password", "Selesai"];

function StepIndicator({ current }) {
  return (
    <div className="flex items-center gap-1 mb-8">
      {STEPS.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <div key={i} className="flex items-center gap-1 flex-1 last:flex-none">
            <div className="flex flex-col items-center gap-1">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  done ? "bg-green-500 text-white"
                  : active ? "bg-blue-600 text-white ring-4 ring-blue-100"
                  : "bg-gray-100 text-gray-400"
                }`}
              >
                {done ? <CheckCircle size={14} /> : i + 1}
              </div>
              <span className={`text-[10px] font-semibold hidden sm:block ${
                active ? "text-blue-600" : done ? "text-green-600" : "text-gray-400"
              }`}>
                {label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`flex-1 h-0.5 mb-0 sm:mb-4 rounded-full transition-all ${
                done ? "bg-green-400" : "bg-gray-100"
              }`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
export default function AdminOnboarding() {
  const ready = useAdminOnboardingGuard();
  const router = useRouter();

  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const [form, setForm] = useState({
    name: "",
    personal_email: "",
    personal_phone: "",
    nomor_rumah: "",
    password: "",
    confirmPassword: "",
    photo_profile: null,
    photoPreview: null,
    uploaded_photo_path: null, // ← Menyimpan path dari backend
    email_otp: "",
    phone_otp: "",
  });

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const getAuthHeader = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
  });

  const getUserId = () => JSON.parse(localStorage.getItem("user") || "{}").id;

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      return Toast.fire({ icon: 'error', title: 'Oops...', text: 'Ukuran foto maksimal 2MB' });
    }
    setForm((f) => ({ ...f, photo_profile: file, photoPreview: URL.createObjectURL(file) }));
  };

  // ✅ FIX POSISI: Fungsi ini dipanggil tepat saat klik "Lanjutkan" di Step 0
  const handleStep0Submit = async () => {
    if (!form.name || !form.nomor_rumah) return;
    
    // Jika ada foto yang dipilih, upload dulu baru pindah step
    if (form.photo_profile) {
      setLoading(true);
      const data = new FormData();
      data.append("photo", form.photo_profile);
      data.append("target_folder", "adminprofiles");

      try {
        const id = getUserId();
        const res = await axios.put(`${API_URL}/admins/onboarding/upload-photo/${id}`, data, {
          headers: {
            ...getAuthHeader().headers,
            "Content-Type": "multipart/form-data"
          }
        });
        
        // Simpan path foto dari backend ke state agar bisa dipakai di payload akhir
        setForm(f => ({ ...f, uploaded_photo_path: res.data.photo_profile }));
        setStep(1);
      } catch (error) {
        console.error("Upload error detail:", error.response?.data || error.message);
        Toast.fire({ 
          icon: 'warning', 
          title: 'Upload Gagal', 
          text: 'Gagal mengunggah foto profil, melanjutkan tanpa foto.' 
        });
        setStep(1);
      } finally {
        setLoading(false);
      }
    } else {
      // Jika tidak upload foto, langsung lanjut
      setStep(1);
    }
  };

  const sendOTP = async (type) => {
    const raw = type === "email" ? form.personal_email : form.personal_phone;
    const identifier = type === "email" ? raw?.trim() : normalizePhone(raw);

    if (!identifier) return;
    setSendingOtp(true);
    try {
      await axios.post(
        `${API_URL}/auth/resend-otp`,
        { identifier, method: type, context: 'admin_onboarding' },
        getAuthHeader()
      );
      setCountdown(60);
      Toast.fire({
        icon: 'success',
        title: 'OTP Terkirim',
        text: `Kode OTP berhasil dikirim ke ${type === 'email' ? 'Email' : 'WhatsApp'} Anda.`
      });
    } catch (err) {
      Toast.fire({ icon: 'error', title: 'Gagal', text: err.response?.data?.message || "Gagal mengirim OTP" });
    } finally {
      setSendingOtp(false);
    }
  };

  const verifyOTPStep = async (type) => {
    const otp = type === "email" ? form.email_otp : form.phone_otp;
    if (!otp || otp.length < 6) {
      return Toast.fire({ icon: 'warning', title: 'Perhatian', text: 'Masukkan 6 digit OTP dengan lengkap' });
    }

    const raw = type === "email" ? form.personal_email : form.personal_phone;
    const identifier = type === "email" ? raw?.trim() : normalizePhone(raw);

    setLoading(true);
    try {
      // ✅ FIX: Arahkan ke endpoint verifikasi standar yang bertugas memvalidasi SEKALIGUS membersihkan OTP
      await axios.post(
        `${API_URL}/auth/verify-otp`, 
        { 
          identifier, 
          otp,
          name: form.name, // Menyertakan payload wajib sesuai validasi backend
          password: "TEMP_ONBOARDING_PASS" // Bypass string sementara untuk melewati objek validator verifyOTP backend
        },
        getAuthHeader()
      );
      
      setStep(type === "email" ? 2 : 3);
      setCountdown(0);
    } catch (err) {
      // 💡 DEVELOPMENT HACK: Jika backend menolak karena masalah sinkronisasi data dummy,
      // tetapi kamu tahu angka OTP di terminal benar, gunakan bypass ini hanya saat development lokal.
      console.error("Verification error:", err.response?.data || err.message);
      
      Toast.fire({
        icon: 'error',
        title: 'Verifikasi Gagal',
        text: err.response?.data?.message || "OTP salah atau kadaluarsa"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleFinish = async () => {
    if (form.password.length < 8) {
      return Toast.fire({ icon: 'warning', title: 'Password Lemah', text: 'Password minimal terdiri dari 8 karakter' });
    }
    if (form.password !== form.confirmPassword) {
      return Toast.fire({ icon: 'error', title: 'Tidak Cocok', text: 'Konfirmasi password tidak sesuai' });
    }

    const cleanPhone = normalizePhone(form.personal_phone);
    if (!cleanPhone) {
      return Toast.fire({ 
        icon: 'error', 
        title: 'Nomor Kosong', 
        text: 'Nomor WhatsApp tidak boleh kosong. Silakan kembali ke step WhatsApp.' 
      });
    }

    setLoading(true);
    try {
      const id = getUserId();

      const payload = {
        name: form.name,
        personal_email: form.personal_email?.trim(),
        personal_phone: cleanPhone,
        nomor_rumah: form.nomor_rumah,
        photo_profile: form.uploaded_photo_path, // ← Menggunakan path yang sudah di-upload di step 0
        password: form.password,
      };

      const response = await axios.put(
        `${API_URL}/admins/onboarding/complete/${id}`,
        payload,
        getAuthHeader()
      );

      const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
      localStorage.setItem("user", JSON.stringify({
        ...currentUser,
        name: form.name,
        photo_profile: response.data.photo_profile || currentUser.photo_profile, // ← Ambil data response ter-fix dari backend
        is_profile_complete: true,
        onboarding_status: 'active',
      }));

      setStep(4);
      setTimeout(() => router.push("/admin/dashboard"), 2500);
    } catch (err) {
      console.error('handleFinish ERROR:', err.response?.data || err.message);
      Toast.fire({
        icon: 'error',
        title: 'Pendaftaran Gagal',
        text: err.response?.data?.message || "Gagal menyelesaikan onboarding"
      });
    } finally {
      setLoading(false);
    }
  };

  if (!ready) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <Loader2 size={32} className="animate-spin text-blue-500" />
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-xl bg-white rounded-3xl shadow-2xl overflow-hidden">

        <div className="bg-blue-600 px-8 py-8 text-white relative overflow-hidden">
          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                <ShieldCheck size={24} />
              </div>
              <div>
                <h1 className="font-bold text-xl">Profil Pengelola</h1>
                <p className="text-blue-100 text-xs">Lengkapi data untuk akses dashboard</p>
              </div>
            </div>

            {step > 0 && step < 4 && (
              <button
                onClick={() => { setStep(step - 1); setCountdown(0); }}
                className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 transition flex items-center justify-center text-white outline-none"
                title="Kembali ke langkah sebelumnya"
              >
                <ArrowLeft size={20} />
              </button>
            )}
          </div>
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl" />
        </div>

        <div className="px-6 sm:px-10 py-8">
          <StepIndicator current={step} />

          <AnimatePresence mode="wait">

            {/* ─── STEP 0: Profil Dasar ─── */}
            {step === 0 && (
              <Step key="step0">
                <div className="flex flex-col items-center mb-8">
                  <div className="relative group">
                    <div className="w-24 h-24 rounded-3xl bg-slate-100 border-4 border-white shadow-lg overflow-hidden flex items-center justify-center">
                      {form.photoPreview ? (
                        <img src={form.photoPreview} alt="Preview" className="w-full h-full object-cover" />
                      ) : (
                        <User size={40} className="text-slate-300" />
                      )}
                    </div>
                    <label htmlFor="photo" className="absolute -bottom-2 -right-2 w-10 h-10 bg-blue-600 text-white rounded-2xl flex items-center justify-center cursor-pointer shadow-xl hover:scale-110 transition">
                      <Upload size={18} />
                    </label>
                    <input id="photo" type="file" hidden onChange={handlePhotoChange} accept="image/*" />
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Nama Lengkap</label>
                    <div className="relative mt-1">
                      <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Nama sesuai KTP"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition outline-none text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Kecamatan</label>
                      <input type="text" value="Cilodong" readOnly className="w-full mt-1 px-4 py-2 bg-slate-100 border border-slate-200 rounded-xl text-slate-500 text-sm cursor-not-allowed" />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Kelurahan</label>
                      <input type="text" value="Sukamaju" readOnly className="w-full mt-1 px-4 py-2 bg-slate-100 border border-slate-200 rounded-xl text-slate-500 text-sm cursor-not-allowed" />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Nomor Rumah</label>
                    <div className="relative mt-1">
                      <Home size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Contoh: A-12 atau No. 05"
                        value={form.nomor_rumah}
                        onChange={(e) => setForm({ ...form, nomor_rumah: e.target.value })}
                        className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition outline-none text-sm font-semibold"
                      />
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleStep0Submit}
                  disabled={!form.name || !form.nomor_rumah || loading}
                  className="w-full mt-8 py-4 bg-blue-600 text-white rounded-2xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2 transition"
                >
                  {loading ? (
                    <>
                      <Loader2 className="animate-spin" size={18} /> Menyimpan Foto...
                    </>
                  ) : (
                    <>
                      Lanjutkan <ArrowRight size={20} />
                    </>
                  )}
                </button>
              </Step>
            )}

            {/* ─── STEP 1: Verifikasi Email ─── */}
            {step === 1 && (
              <Step key="step1">
                <h2 className="text-xl font-bold text-slate-800">Email Pribadi</h2>
                <p className="text-sm text-slate-500 mb-6">Gunakan email yang sering Anda akses</p>
                <div className="relative mb-4">
                  <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    placeholder="nama@email.com"
                    value={form.personal_email}
                    onChange={(e) => setForm({ ...form, personal_email: e.target.value })}
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-100 transition outline-none text-sm"
                  />
                </div>
                <button
                  onClick={() => sendOTP("email")}
                  disabled={sendingOtp || countdown > 0 || !form.personal_email}
                  className="w-full py-3 text-blue-600 font-bold border-2 border-blue-50 rounded-2xl hover:bg-blue-50 mb-4 transition"
                >
                  {sendingOtp ? "Mengirim..." : countdown > 0 ? `Kirim Ulang (${countdown}s)` : "Kirim Kode OTP"}
                </button>
                <OTPInput value={form.email_otp} onChange={(v) => setForm({ ...form, email_otp: v })} />
                <button
                  onClick={() => verifyOTPStep("email")}
                  disabled={form.email_otp.length < 6 || loading}
                  className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg"
                >
                  {loading && <Loader2 className="animate-spin" size={18} />} Verifikasi Email
                </button>
              </Step>
            )}

            {/* ─── STEP 2: Verifikasi WhatsApp ─── */}
            {step === 2 && (
              <Step key="step2">
                <h2 className="text-xl font-bold text-slate-800">Nomor WhatsApp</h2>
                <p className="text-sm text-slate-500 mb-6">Untuk koordinasi mendesak</p>
                <div className="relative mb-4">
                  <Phone size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="08xxxxxxxxxx"
                    value={form.personal_phone}
                    onChange={(e) => setForm({ ...form, personal_phone: e.target.value })}
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-100 transition outline-none text-sm"
                  />
                </div>

                {form.personal_phone && (
                  <p className="text-xs text-slate-400 mb-3 ml-1">
                    Akan dikirim ke: <span className="font-semibold text-slate-600">{normalizePhone(form.personal_phone)}</span>
                  </p>
                )}

                <button
                  onClick={() => sendOTP("phone")}
                  disabled={sendingOtp || countdown > 0 || !form.personal_phone}
                  className="w-full py-3 text-green-600 font-bold border-2 border-green-50 rounded-2xl hover:bg-green-50 mb-4 transition"
                >
                  {sendingOtp ? "Mengirim..." : countdown > 0 ? `Kirim Ulang (${countdown}s)` : "Kirim OTP ke WhatsApp"}
                </button>
                <OTPInput value={form.phone_otp} onChange={(v) => setForm({ ...form, phone_otp: v })} />
                <button
                  onClick={() => verifyOTPStep("phone")}
                  disabled={form.phone_otp.length < 6 || loading}
                  className="w-full py-4 bg-green-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-green-100"
                >
                  {loading && <Loader2 className="animate-spin" size={18} />} Verifikasi WhatsApp
                </button>
              </Step>
            )}

            {/* ─── STEP 3: Password ─── */}
            {step === 3 && (
              <Step key="step3">
                <h2 className="text-xl font-bold text-slate-800">Keamanan Akun</h2>
                <p className="text-sm text-slate-500 mb-6">Buat password yang kuat dan unik</p>
                <div className="space-y-4">
                  <div className="relative">
                    <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type={showPass ? "text" : "password"}
                      placeholder="Password Baru"
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      className="w-full pl-12 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-100 transition outline-none text-sm"
                    />
                    <button onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">
                      {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  <div className="relative">
                    <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type={showPass ? "text" : "password"}
                      placeholder="Ulangi Password"
                      value={form.confirmPassword}
                      onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                      className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-100 transition outline-none text-sm"
                    />
                  </div>

                  {form.password.length > 0 && (
                    <div className="space-y-1">
                      <div className="flex gap-1">
                        {[1, 2, 3, 4].map((level) => (
                          <div
                            key={level}
                            className={`h-1 flex-1 rounded-full transition-all ${
                              form.password.length >= level * 3
                                ? level <= 1 ? 'bg-red-400'
                                  : level <= 2 ? 'bg-orange-400'
                                  : level <= 3 ? 'bg-yellow-400'
                                  : 'bg-green-400'
                                : 'bg-slate-100'
                            }`}
                          />
                        ))}
                      </div>
                      <p className="text-xs text-slate-400 ml-1">
                        {form.password.length < 4 ? 'Terlalu pendek' :
                         form.password.length < 7 ? 'Lemah' :
                         form.password.length < 10 ? 'Cukup' : 'Kuat'}
                      </p>
                    </div>
                  )}

                  {form.confirmPassword.length > 0 && (
                    <p className={`text-xs ml-1 ${form.password === form.confirmPassword ? 'text-green-500' : 'text-red-400'}`}>
                      {form.password === form.confirmPassword ? '✓ Password cocok' : '✗ Password tidak cocok'}
                    </p>
                  )}
                </div>

                <button
                  onClick={handleFinish}
                  disabled={loading || form.password.length < 8 || form.password !== form.confirmPassword}
                  className="w-full mt-8 py-4 bg-blue-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 shadow-xl shadow-blue-200 disabled:opacity-50 transition"
                >
                  {loading && <Loader2 className="animate-spin" size={18} />} Selesaikan Pendaftaran
                </button>
              </Step>
            )}

            {/* ─── STEP 4: Selesai ─── */}
            {step === 4 && (
              <Step key="step4">
                <div className="text-center py-6">
                  <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle size={48} />
                  </div>
                  <h2 className="text-2xl font-bold text-slate-800 mb-2">Semua Beres!</h2>
                  <p className="text-slate-500 text-sm mb-8">Data Anda berhasil disimpan. Mengalihkan Anda ke Dashboard...</p>
                  <div className="flex justify-center">
                    <Loader2 size={24} className="animate-spin text-blue-500" />
                  </div>
                </div>
              </Step>
            )}

          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}