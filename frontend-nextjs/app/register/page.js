"use client";
import { useState, useEffect } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { OTPInput } from "input-otp";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, XCircle, AlertCircle, X } from "lucide-react";

// ─── Varian Animasi untuk staggered input (muncul satu per satu) ───────────────
const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

// Varian Animasi untuk perpindahan Step (Slide & Fade)
const stepVariants = {
  enter: (direction) => ({
    x: direction > 0 ? 100 : -100,
    opacity: 0
  }),
  center: {
    x: 0,
    opacity: 1,
    transition: { duration: 0.4, ease: "easeInOut" }
  },
  exit: (direction) => ({
    x: direction < 0 ? 100 : -100,
    opacity: 0,
    transition: { duration: 0.3, ease: "easeInOut" }
  })
};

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

// ─── Main Page Component ──────────────────────────────────────────────────────
export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(0); 
  const [otp, setOtp] = useState("");
  const [identifier, setIdentifier] = useState("");
  
  const [formData, setFormData] = useState({
    name: "",
    nomor_rumah: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  // State untuk manajemen Custom Toast melayang
  const [toast, setToast] = useState({ show: false, message: "", type: "success" });

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
  };

  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  const changeStep = (newStep) => {
    setDirection(newStep > step ? 1 : -1);
    setStep(newStep);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    const isEmail = identifier.includes("@");
    let formattedIdentifier = identifier;

    if (!isEmail) {
      formattedIdentifier = identifier.replace(/\D/g, ""); 
      if (formattedIdentifier.startsWith("0")) {
        formattedIdentifier = "62" + formattedIdentifier.slice(1);
      }
      setIdentifier(formattedIdentifier);
    }
    
    try {
      await axios.post("http://localhost:5000/api/auth/register", {
        name: formData.name,
        [isEmail ? "email" : "phone"]: formattedIdentifier,
        nomor_rumah: formData.nomor_rumah,
        password: formData.password,
        method: isEmail ? "email" : "phone"
      });
      
      showToast("OTP berhasil dikirim ke " + formattedIdentifier, "success");
      changeStep(2);
      setResendTimer(60);
    } catch (err) {
      showToast(err.response?.data?.message || "Gagal mendaftar. Cek koneksi server.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (otpValue) => {
    setLoading(true);
    try {
      const response = await axios.post("http://localhost:5000/api/auth/verify-otp", {
        identifier: identifier,
        otp: otpValue,
        name: formData.name,
        password: formData.password,
        nomor_rumah: formData.nomor_rumah
      });
      
      if (response.status === 200) {
        showToast("Pendaftaran berhasil! Mengalihkan ke halaman login...", "success");
        setTimeout(() => {
          router.push("/login");
        }, 1500);
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Verifikasi Gagal", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col md:flex-row bg-white overflow-hidden relative">
      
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

      {/* --- SISI KIRI: FORM --- */}
      <section className="w-full md:w-[45%] flex items-center justify-center p-8 md:p-16 relative">
        <div className="w-full max-w-sm">
          
          {/* Logo dengan Animasi Pop-in */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
            className="mb-10"
          >
            <span className="font-black text-4xl tracking-tight">
              <span className="text-slate-900">SWA</span>
              <span className="text-blue-600">SI</span>
            </span>c
          </motion.div>

          {/* Wrapper AnimatePresence untuk mendeteksi pergantian Step */}
          <div className="relative overflow-visible min-h-[500px]">
            <AnimatePresence mode="wait" custom={direction}>
              {step === 1 ? (
                <motion.div
                  key="step1"
                  custom={direction}
                  variants={stepVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  className="space-y-6 w-full"
                >
                  <header>
                    <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Buat Akun Baru</h2>
                    <p className="text-slate-500 mt-2">Silakan lengkapi data diri Anda sebagai warga.</p>
                  </header>

                  <motion.form 
                    onSubmit={handleSubmit} 
                    className="space-y-4"
                    variants={containerVariants}
                    initial="hidden"
                    animate="show"
                  >
                    <motion.div variants={itemVariants} className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700">Nama Lengkap</label>
                      <input 
                        type="text" required placeholder="Masukan Nama"
                        className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all"
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                      />
                    </motion.div>

                    <motion.div variants={itemVariants} className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700">Email atau No. WhatsApp</label>
                      <input 
                        type="text" required placeholder="+62/@gmail.com"
                        className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all"
                        onChange={(e) => setIdentifier(e.target.value)}
                      />
                    </motion.div>

                    <motion.div variants={itemVariants} className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700">Nomor Rumah</label>
                      <input 
                        type="text" required placeholder="Blok A No. 10"
                        className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all"
                        onChange={(e) => setFormData({...formData, nomor_rumah: e.target.value})}
                      />
                    </motion.div>

                    <motion.div variants={itemVariants} className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700">Kata Sandi</label>
                      <input 
                        type="password" required placeholder="••••••••"
                        className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all"
                        onChange={(e) => setFormData({...formData, password: e.target.value})}
                      />
                    </motion.div>

                    <motion.button 
                      variants={itemVariants}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.98 }}
                      disabled={loading}
                      className="w-full py-4 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl font-bold shadow-xl shadow-slate-200 transition-colors mt-4 disabled:bg-slate-300 flex justify-center items-center gap-2"
                    >
                      {loading ? (
                        <>
                          <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                          <span>Menyiapkan OTP...</span>
                        </>
                      ) : "Daftar Sekarang"}
                    </motion.button>
                  </motion.form>
                </motion.div>
              ) : (
                /* --- STEP 2: VERIFIKASI OTP --- */
                <motion.div
                  key="step2"
                  custom={direction}
                  variants={stepVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  className="text-center md:text-left w-full"
                >
                  <header className="mb-8">
                    <h2 className="text-2xl font-bold text-slate-900">Verifikasi Akun</h2>
                    <p className="text-slate-500 mt-2">Masukkan 6 digit kode yang dikirim ke <br/><span className="font-bold text-slate-800">{identifier}</span></p>
                  </header>

                  <div className="flex justify-center md:justify-start mb-8">
                    <OTPInput
                      maxLength={6}
                      value={otp}
                      onChange={setOtp}
                      onComplete={handleVerifyOtp}
                      render={({ slots }) => (
                        <div className="flex gap-2 sm:gap-3">
                          {slots.map((slot, idx) => (
                            <motion.div 
                              key={idx} 
                              initial={{ scale: 0.8, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              transition={{ delay: idx * 0.05 }}
                              className={`w-11 h-14 border-2 rounded-xl flex items-center justify-center text-xl font-bold transition-all ${slot.isActive ? "border-blue-600 ring-4 ring-blue-50" : "border-slate-100 text-slate-700 bg-slate-50"}`}
                            >
                              {slot.char || (slot.isActive && <div className="w-0.5 h-6 bg-blue-600 animate-pulse"/>)}
                            </motion.div>
                          ))}
                        </div>
                      )}
                    />
                  </div>

                  <motion.button 
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleVerifyOtp(otp)}
                    disabled={loading || otp.length < 6}
                    className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold transition-colors disabled:bg-slate-200 shadow-lg shadow-blue-100 flex justify-center items-center gap-2"
                  >
                    {loading ? (
                      <>
                        <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                        <span>Memproses...</span>
                      </>
                    ) : "Konfirmasi Verifikasi"}
                  </motion.button>
                  
                  <button 
                    onClick={() => { changeStep(1); setOtp(""); }} 
                    className="w-full mt-4 text-sm font-semibold text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    Ganti Alamat Email/No. HP
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <footer className="mt-10 text-center">
            <p className="text-slate-500 text-sm">
              Sudah punya akun? <a href="/login" className="text-blue-600 font-bold hover:underline">Masuk</a>
            </p>
          </footer>
        </div>
      </section>

      {/* --- SISI KANAN: BRANDING AREA --- */}
      <section className="hidden md:flex flex-1 bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-800 p-16 flex-col justify-between text-white relative overflow-hidden">
        
        {/* Dekorasi Background */}
        <motion.div 
          animate={{ y: [0, -15, 0], x: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
          className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20"
        ></motion.div>
        <motion.div 
          animate={{ y: [0, 20, 0], x: [0, -10, 0] }}
          transition={{ repeat: Infinity, duration: 8, ease: "easeInOut" }}
          className="absolute bottom-0 left-0 w-64 h-64 bg-blue-400/20 rounded-full blur-3xl -ml-20 -mb-20"
        ></motion.div>

        {/* Konten Atas */}
        <div className="relative z-10">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: "5rem" }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="h-1.5 bg-blue-300 rounded-full mb-8"
          ></motion.div>
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="text-5xl font-black leading-tight tracking-tight"
          >
            Wujudkan Lingkungan <br/> Lebih Nyaman & Digital.
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="text-blue-100 mt-6 text-lg max-w-md leading-relaxed font-light"
          >
            Platform resmi warga Sidamukti. Lapor masalah, pantau info kampung, dan nikmati layanan digital kelurahan dalam satu genggaman.
          </motion.p>
        </div>

        {/* Konten Bawah (Fitur) */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="relative z-10 grid grid-cols-2 gap-8 border-t border-white/10 pt-10"
        >
          <div>
            <h4 className="font-bold text-xl">Respon Cepat</h4>
            <p className="text-blue-200/80 text-sm mt-1 italic">Laporan langsung diteruskan ke petugas RT/RW terkait.</p>
          </div>
          <div>
            <h4 className="font-bold text-xl">Transparan</h4>
            <p className="text-blue-200/80 text-sm mt-1 italic">Pantau setiap progres pengaduan secara real-time.</p>
          </div>
        </motion.div>
      </section>

    </main>
  );
}