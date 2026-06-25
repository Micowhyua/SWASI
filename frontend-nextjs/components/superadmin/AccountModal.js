import { useState, useEffect } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { motion, AnimatePresence } from "framer-motion";
import { X, Eye, EyeOff, Loader2 } from "lucide-react";

const API_BASE_URL = "http://localhost:5000";

export default function AccountModal({ isOpen, onClose, onSuccess, editData = null, activeTab }) {
  const isEdit = !!editData;
  const [emailInput, setEmailInput] = useState("");
  const [form, setForm] = useState({
    name: "", password: "", role: "user", nomor_rumah: "", is_verified: 1,
    alamat_campung: "Sidamukti", kelurahan: "Sukamaju",
    kecamatan: "Cilodong", provinsi: "Jawa Barat",
  });
  const [showPass, setShowPass] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isEdit && editData) {
      setForm({
        name: editData.name || "", password: "", role: editData.role || "user",
        nomor_rumah: editData.nomor_rumah || "", is_verified: editData.is_verified ?? 1,
        alamat_campung: editData.alamat_campung || "Sidamukti",
        kelurahan: editData.kelurahan || "Sukamaju",
        kecamatan: editData.kecamatan || "Cilodong",
        provinsi: editData.provinsi || "Jawa Barat",
      });
      setEmailInput(editData.email || "");
    } else {
      setForm({
        name: "", password: "", role: activeTab === "admin" ? "admin" : "user",
        nomor_rumah: "", is_verified: 1,
        alamat_campung: "Sidamukti", kelurahan: "Sukamaju",
        kecamatan: "Cilodong", provinsi: "Jawa Barat",
      });
      setEmailInput("");
    }
  }, [editData, isOpen, activeTab]);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (!form.name || !emailInput || (!isEdit && !form.password)) {
      Swal.fire("Peringatan", "Semua kolom wajib diisi!", "warning"); return;
    }
    if (!emailInput.includes("@")) {
      Swal.fire("Format Salah", "Masukkan alamat email yang valid!", "error"); return;
    }
    const payload = {
      name: form.name, email: emailInput.trim(), password: form.password,
      role: form.role, nomor_rumah: form.role === "user" ? (form.nomor_rumah || null) : null,
    };
    try {
      setSaving(true);
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };
      if (isEdit) {
        if (!payload.password || payload.password.trim() === "") delete payload.password;
        if (editData.role === "admin") {
          await axios.put(`${API_BASE_URL}/api/admins/update/${editData.id}`, payload, config);
        } else {
          await axios.put(`${API_BASE_URL}/api/admins/users/update/${editData.id}`, payload, config);
        }
        Swal.fire("Berhasil", "Data akun berhasil diperbarui.", "success");
      } else {
        if (form.role === "admin") {
          await axios.post(`${API_BASE_URL}/api/admins/create`, payload, config);
        } else {
          await axios.post(`${API_BASE_URL}/api/admins/users/create`, payload, config);
        }
        Swal.fire("Berhasil", `Akun ${form.role === "admin" ? "Administrator" : "Warga"} berhasil didaftarkan!`, "success");
      }
      onSuccess(); onClose();
    } catch (err) {
      Swal.fire("Gagal", err.response?.data?.message || "Terjadi kesalahan pada server", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 backdrop-blur-md bg-black/30"
        >
          <motion.div
            initial={{ scale: 0.92, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 28 }}
            className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden border border-slate-100"
          >
            {/* Header */}
            <div className="bg-blue-600 p-6 text-white flex justify-between items-center">
              <div>
                <h2 className="text-lg font-black">{isEdit ? "Edit Data Akun" : "Registrasi Pengguna Baru"}</h2>
                <p className="text-[11px] text-blue-200 mt-0.5">Manajemen Akun oleh Super Admin</p>
              </div>
              <motion.button
                whileHover={{ rotate: 90 }}
                transition={{ duration: 0.2 }}
                onClick={onClose}
                className="p-2 hover:bg-white/20 rounded-lg text-blue-100 hover:text-white transition"
              >
                <X size={20} />
              </motion.button>
            </div>

            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase mb-1.5 block tracking-wide">Nama Lengkap</label>
                <input
                  type="text" value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-400 transition"
                  placeholder="Masukkan nama lengkap"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase mb-1.5 block tracking-wide">Alamat Email</label>
                <input
                  type="email" value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-400 transition"
                  placeholder="contoh@email.com"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase mb-1.5 block tracking-wide">Nomor Rumah</label>
                  <input
                    type="text" value={form.nomor_rumah}
                    onChange={(e) => setForm({ ...form, nomor_rumah: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-400 transition disabled:bg-slate-50 disabled:text-slate-300"
                    placeholder="A-12" disabled={form.role !== "user"}
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase mb-1.5 block tracking-wide">Hak Akses</label>
                  <select
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl bg-white text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-400 transition font-medium"
                  >
                    <option value="user">User / Warga</option>
                    <option value="admin">Administrator</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase mb-1.5 block tracking-wide">Kata Sandi</label>
                <div className="relative">
                  <button
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-blue-600 transition"
                  >
                    {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                  <input
                    type={showPass ? "text" : "password"} value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-400 transition"
                    placeholder={isEdit ? "Kosongkan jika tidak diubah" : "••••••••"}
                  />
                </div>
              </div>
              <div className="pt-2 border-t border-dashed border-slate-200">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                  Wilayah Default Sistem
                </span>
                <div className="grid grid-cols-2 gap-2 text-xs text-slate-500 bg-blue-50 p-3 rounded-xl border border-blue-100">
                  <div>Kampung: <strong className="text-slate-700">{form.alamat_campung}</strong></div>
                  <div>Kelurahan: <strong className="text-slate-700">{form.kelurahan}</strong></div>
                  <div>Kecamatan: <strong className="text-slate-700">{form.kecamatan}</strong></div>
                  <div>Provinsi: <strong className="text-slate-700">{form.provinsi}</strong></div>
                </div>
              </div>
            </div>

            <div className="p-5 bg-slate-50 flex gap-3 border-t border-slate-100">
              <button
                onClick={onClose}
                className="flex-1 py-2.5 text-slate-600 hover:bg-slate-200 rounded-xl transition text-sm font-semibold"
              >
                Batal
              </button>
              <motion.button
                onClick={handleSubmit}
                disabled={saving}
                whileTap={{ scale: 0.97 }}
                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition flex items-center justify-center text-sm shadow-md shadow-blue-200"
              >
                {saving ? <Loader2 className="animate-spin" size={18} /> : "Simpan Akun"}
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}