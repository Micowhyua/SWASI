"use client";
import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { ChevronLeft, ShieldCheck, Zap, AlertCircle, CheckCircle2, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import { DEFAULT_CENTER } from "../../../components/dashboard/create/constants";
import { PriorityBadge } from "../../../components/dashboard/create/ui";
import { MediaUploader } from "../../../components/dashboard/create/MediaUploader";
import { LocationPicker } from "../../../components/dashboard/create/LocationPicker";
import { ReportForm } from "../../../components/dashboard/create/ReportForm";

// ─── Custom Toast Component (Konsisten dengan Halaman Auth) ───────────────────
function Toast({ message, type, onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const styles = {
    success: { bg: "bg-emerald-50 border-emerald-200", text: "text-emerald-800", icon: <CheckCircle2 className="text-emerald-500" size={20} /> },
    error: { bg: "bg-rose-50 border-rose-200", text: "text-rose-800", icon: <AlertCircle className="text-rose-500" size={20} /> },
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
export default function CreateReportPage() {
  const router = useRouter();

  // --- UI & Toast state ---
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [toast, setToast] = useState({ show: false, message: "", type: "error" });

  const showToast = (message, type = "error") => {
    setToast({ show: true, message, type });
  };

  // --- Media state ---
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [currentMediaIndex, setCurrentMediaIndex] = useState(0);

  // --- Location state ---
  const [addressInput, setAddressInput] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [latInput, setLatInput] = useState(DEFAULT_CENTER.lat.toString());
  const [lngInput, setLngInput] = useState(DEFAULT_CENTER.lng.toString());
  const [coordErrors, setCoordErrors] = useState({ lat: "", lng: "" });

  // --- Form data ---
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "lingkungan",
    priority: "low",
    location: "",
    is_anonymous: 0,
    coordinates: DEFAULT_CENTER,
  });

  useEffect(() => {
    router.prefetch("/dashboard");
  }, [router]);

  // ── Step auto-advance ──────────────────────────────────────────────
  useEffect(() => {
    if (formData.title.length > 5 && previews.length > 0) setStep(2);
    if (formData.description.length > 20) setStep(3);
  }, [formData.title, formData.description, previews.length]);

  // ── Form field change ──────────────────────────────────────────────
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePriorityChange = (priority) => {
    setFormData((prev) => ({ ...prev, priority }));
  };

  const handleAnonymousToggle = () => {
    setFormData((prev) => ({ ...prev, is_anonymous: prev.is_anonymous ? 0 : 1 }));
  };

  // ── Media Handlers dengan Cleanup Memory ────────────────────────────
  const handleFileChange = (e) => {
    const selected = Array.from(e.target.files);
    if (files.length + selected.length > 5) {
      return showToast("Maksimal unggahan adalah 5 media", "error");
    }
    setFiles((prev) => [...prev, ...selected]);
    const newPreviews = selected.map((f) => ({
      url: URL.createObjectURL(f),
      type: f.type.startsWith("video") ? "video" : "image",
    }));
    setPreviews((prev) => [...prev, ...newPreviews]);
  };

  const removeMedia = (index) => {
    // Revoke URL untuk mencegah memory leak
    if (previews[index]?.url) {
      URL.revokeObjectURL(previews[index].url);
    }
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => {
      const next = prev.filter((_, i) => i !== index);
      if (currentMediaIndex >= next.length) setCurrentMediaIndex(0);
      return next;
    });
  };

  // Cleanup effect jika komponen unmount saat object URL masih aktif
  useEffect(() => {
    return () => {
      previews.forEach((preview) => URL.revokeObjectURL(preview.url));
    };
  }, []);

  // ── Location helpers ───────────────────────────────────────────────
  const updateLocationContext = useCallback((lat, lng, rawAddress = null) => {
    setFormData((prev) => ({
      ...prev,
      coordinates: { lat, lng },
      ...(rawAddress !== null ? { location: rawAddress } : {}),
    }));
    setLatInput(lat.toFixed(6));
    setLngInput(lng.toFixed(6));
    setCoordErrors({ lat: "", lng: "" });
  }, [])

  const fetchAddressFromCoords = async (lat, lng) => {
    try {
      // WAJIB menyertakan User-Agent agar tidak diblokir oleh OpenStreetMap Nominatim
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=id`,
        {
          headers: {
            "User-Agent": "AplikasiLaporanMasyarakat/1.0 (kontak-email-kamu@domain.com)"
          }
        }
      );

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const data = await res.json();
      if (data?.display_name) {
        setFormData((prev) => ({ ...prev, location: data.display_name }));
        setAddressInput(data.display_name);
      }
    } catch (err) {
      console.error("Gagal memuat alamat dari koordinat:", err);
      // Agar aplikasi tidak crash, beri tahu user via toast jika diperlukan
      showToast("Gagal mengambil nama alamat dari peta otomatis.", "warning");
    }
  };

  // Address search suggestions
  useEffect(() => {
    if (addressInput.length < 3 || !showSuggestions) {
      setSuggestions([]);
      return;
    }
    
    const t = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
            addressInput
          )}&limit=5&countrycodes=id&accept-language=id`,
          {
            headers: {
              "User-Agent": "AplikasiLaporanMasyarakat/1.0 (kontak-email-kamu@domain.com)"
            }
          }
        );

        if (res.ok) {
          setSuggestions(await res.json());
        }
      } catch (err) {
        console.error("Gagal memuat saran alamat:", err);
      }
    }, 600); // Naikkan sedikit jeda debounce agar lebih aman dari rate-limit
    
    return () => clearTimeout(t);
  }, [addressInput, showSuggestions]);
  
  const handleSelectSuggestion = (item) => {
    const lat = parseFloat(item.lat);
    const lng = parseFloat(item.lon);
    updateLocationContext(lat, lng, item.display_name);
    setAddressInput(item.display_name);
    setSuggestions([]);
    setShowSuggestions(false);
  };

  const onMapClick = (lat, lng) => {
    updateLocationContext(lat, lng, `${lat.toFixed(6)}, ${lng.toFixed(6)}`);
    fetchAddressFromCoords(lat, lng);
  };

  const onMarkerDragEnd = (lat, lng) => {
    updateLocationContext(lat, lng, `${lat.toFixed(6)}, ${lng.toFixed(6)}`);
    fetchAddressFromCoords(lat, lng);
  };

  const handleManualCoordChange = (type, value) => {
    if (type === "lat") {
      setLatInput(value);
      const p = parseFloat(value);
      if (!isNaN(p) && p >= -90 && p <= 90) {
        setCoordErrors((e) => ({ ...e, lat: "" }));
        setFormData((prev) => ({ ...prev, coordinates: { ...prev.coordinates, lat: p } }));
      } else {
        setCoordErrors((e) => ({ ...e, lat: "Latitude tidak valid (-90 s/d 90)" }));
      }
    } else {
      setLngInput(value);
      const p = parseFloat(value);
      if (!isNaN(p) && p >= -180 && p <= 180) {
        setCoordErrors((e) => ({ ...e, lng: "" }));
        setFormData((prev) => ({ ...prev, coordinates: { ...prev.coordinates, lng: p } }));
      } else {
        setCoordErrors((e) => ({ ...e, lng: "Longitude tidak valid (-180 s/d 180)" }));
      }
    }
  };

  const handleManualCoordBlur = () => {
    if (!coordErrors.lat && !coordErrors.lng) {
      fetchAddressFromCoords(formData.coordinates.lat, formData.coordinates.lng);
    }
  };

  // ── Submit Laporan ──────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (coordErrors.lat || !latInput || coordErrors.lng || !lngInput) {
      return showToast("Mohon perbaiki isian koordinat peta terlebih dahulu.", "error");
    }
    setLoading(true);
    const token = localStorage.getItem("token");
    if (!token) {
      showToast("Sesi Anda habis. Silakan login kembali.", "error");
      setLoading(false);
      setTimeout(() => router.push("/login"), 2000);
      return;
    }

    const data = new FormData();
    Object.keys(formData).forEach((key) => {
      if (key === "coordinates") {
        data.append("latitude", formData.coordinates.lat);
        data.append("longitude", formData.coordinates.lng);
      } else {
        data.append(key, formData[key]);
      }
    });
    files.forEach((f) => data.append("media", f));

    try {
      const res = await axios.post("http://localhost:5000/api/reports", data, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.status === 201 || res.status === 200) {
        showToast("Laporan Anda berhasil terkirim!", "success");
        setTimeout(() => router.push("/dashboard"), 1500);
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Terjadi kesalahan pada server.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen w-full bg-slate-50 font-sans overflow-x-hidden relative"
      style={{ fontFamily: "'DM Sans', 'Plus Jakarta Sans', sans-serif" }}
    >
      {/* Toast Container Global */}
      <AnimatePresence>
        {toast.show && (
          <Toast 
            message={toast.message} 
            type={toast.type} 
            onClose={() => setToast((t) => ({ ...t, show: false }))} 
          />
        )}
      </AnimatePresence>

      {/* Top nav bar */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-indigo-600 hover:text-white text-slate-600 flex items-center justify-center transition-all duration-200"
            >
              <ChevronLeft size={18} />
            </button>
            <div>
              <h1 className="text-sm font-black text-slate-800 leading-tight">Buat Laporan Baru</h1>
              <p className="text-[10px] text-slate-400 font-medium">Laporkan masalah di sekitar Anda</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <PriorityBadge priority={formData.priority} />
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 border border-emerald-100 rounded-full text-[10px] font-bold text-emerald-700">
              <ShieldCheck size={11} />
              Terenkripsi
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* ── Left column (Animated) ── */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-5 flex flex-col gap-5"
          >
            <MediaUploader
              previews={previews}
              currentIndex={currentMediaIndex}
              onFileChange={handleFileChange}
              onRemove={removeMedia}
              onThumbClick={setCurrentMediaIndex}
            />
            <LocationPicker
              addressInput={addressInput}
              onAddressChange={(val) => { setAddressInput(val); setShowSuggestions(true); }}
              onAddressFocus={() => setShowSuggestions(true)}
              onAddressClear={() => { setAddressInput(""); setSuggestions([]); }}
              suggestions={suggestions}
              showSuggestions={showSuggestions}
              onSelectSuggestion={handleSelectSuggestion}
              coordinates={formData.coordinates}
              location={formData.location}
              latInput={latInput}
              lngInput={lngInput}
              coordErrors={coordErrors}
              onMapClick={onMapClick}
              onMarkerDragEnd={onMarkerDragEnd}
              onManualCoordChange={handleManualCoordChange}
              onManualCoordBlur={handleManualCoordBlur}
            />
          </motion.div>

          {/* ── Right column (Animated) ── */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="lg:col-span-7 flex flex-col gap-5"
          >
            <ReportForm
              formData={formData}
              onChange={handleChange}
              onPriorityChange={handlePriorityChange}
              onAnonymousToggle={handleAnonymousToggle}
              onSubmit={handleSubmit}
              loading={loading}
              step={step}
            />

            {/* Bottom stat cards */}
            <div className="grid grid-cols-2 gap-4">
              {[
                {
                  icon: ShieldCheck,
                  title: "Data Aman",
                  desc: "Enkripsi end-to-end untuk setiap laporan",
                  accent: "text-emerald-600",
                  bg: "bg-emerald-50",
                  border: "border-emerald-100",
                },
                {
                  icon: Zap,
                  title: "Respon Cepat",
                  desc: "Sistem AI prioritas otomatis aktif",
                  accent: "text-amber-600",
                  bg: "bg-amber-50",
                  border: "border-amber-100",
                },
              ].map(({ icon: Icon, title, desc, accent, bg, border }, idx) => (
                <motion.div
                  key={title}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.2 + idx * 0.1 }}
                  whileHover={{ y: -3, transition: { duration: 0.2 } }}
                  className={`bg-white border ${border} rounded-2xl p-4 flex items-start gap-3 shadow-sm hover:shadow-md transition-shadow cursor-default`}
                >
                  <div className={`w-9 h-9 ${bg} rounded-xl flex items-center justify-center shrink-0`}>
                    <Icon size={16} className={accent} />
                  </div>
                  <div>
                    <p className="text-xs font-black text-slate-800">{title}</p>
                    <p className="text-[10px] text-slate-500 font-medium leading-snug mt-0.5">{desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

        </div>
      </div>
    </div>
  );
}