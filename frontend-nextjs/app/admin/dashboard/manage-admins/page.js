"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import Swal from "sweetalert2";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus, Pencil, Trash2, Search, RotateCcw, Home, FileText,
  Loader2, Users, UserCheck, UserX, Shield, ChevronRight, SlidersHorizontal,
} from "lucide-react";

import {
  StatCard, OnboardingBadge, UserAvatar, Sidebar,
  AccountModal, MediaLightbox, UserReportsPopupModal,
} from "../../../../components/superadmin";

const API_BASE_URL = "http://localhost:5000";

const rowVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.04, duration: 0.35 } }),
};

export default function ManageAdmins() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("admin");
  const [adminsList, setAdminsList] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [reportPopupOpen, setReportPopupOpen] = useState(false);
  const [selectedUserReport, setSelectedUserReport] = useState(null);
  const [lightboxSrc, setLightboxSrc] = useState(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [adminStatusFilter, setAdminStatusFilter] = useState("all");

  const pollRef = useRef(null);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user") || "null");
    setUser(storedUser);
  }, []);

  const getConfig = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    return { headers: { Authorization: `Bearer ${token}` } };
  };

  const fetchAdmins = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const res = await axios.get(`${API_BASE_URL}/api/admins`, getConfig());
      setAdminsList(Array.isArray(res.data) ? res.data : []);
    } catch (err) { console.error("Gagal memuat data admin:", err); }
    finally { if (!silent) setLoading(false); }
  };

  const fetchUsers = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const res = await axios.get(`${API_BASE_URL}/api/admins/users`, getConfig());
      setUsersList(Array.isArray(res.data) ? res.data : []);
    } catch (err) { console.error("Gagal memuat data warga:", err); }
    finally { if (!silent) setLoading(false); }
  };

  const fetchReports = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/reports/all`, getConfig());
      setReports(Array.isArray(res.data) ? res.data : []);
    } catch { setReports([]); }
  };

  const refreshData = (silent = false) => {
    if (activeTab === "admin") { fetchAdmins(silent); }
    else { fetchUsers(silent); fetchReports(); }
  };

  useEffect(() => { setSearchTerm(""); refreshData(); }, [activeTab]);
  useEffect(() => {
    pollRef.current = setInterval(() => refreshData(true), 15000);
    return () => clearInterval(pollRef.current);
  }, [activeTab]);

  const handleLogout = async () => {
    const result = await Swal.fire({
      title: "Konfirmasi Logout",
      text: "Apakah kamu yakin ingin keluar dari sesi ini?",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Ya, Keluar",
      cancelButtonText: "Batal",
      confirmButtonColor: "#2563EB",
    });
    if (result.isConfirmed) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      router.push("/login");
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSearchTerm("");
    setAdminStatusFilter("all");
  };

  const handleDeleteAccount = async (id, name, role) => {
    const result = await Swal.fire({
      title: "Hapus Akun?",
      text: `Akun ${name || id} akan dihapus secara permanen!`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Ya, Hapus Permanen",
      confirmButtonColor: "#ef4444",
    });
    if (result.isConfirmed) {
      try {
        if (role === "admin") {
          await axios.delete(`${API_BASE_URL}/api/admins/delete/${id}`, getConfig());
        } else {
          await axios.delete(`${API_BASE_URL}/api/admins/users/delete/${id}`, getConfig());
        }
        Swal.fire("Terhapus", "Akun berhasil dihapus.", "success");
        refreshData();
      } catch (err) {
        Swal.fire("Gagal", err.response?.data?.message || "Gagal menghapus data", "error");
      }
    }
  };

  const filteredAdmins = useMemo(() => {
    return adminsList.filter((admin) => {
      const matchesSearch =
        (admin.name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (admin.email || "").toLowerCase().includes(searchTerm.toLowerCase());
      let matchesStatus = true;
      if (adminStatusFilter === "complete") matchesStatus = admin.is_profile_complete === 1;
      if (adminStatusFilter === "incomplete") matchesStatus = !admin.is_profile_complete || admin.is_profile_complete === 0;
      return matchesSearch && matchesStatus;
    });
  }, [adminsList, searchTerm, adminStatusFilter]);

  const filteredCitizens = useMemo(() => {
    return usersList.filter(
      (u) =>
        (u.name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (u.email || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (u.nomor_rumah || "").toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [usersList, searchTerm]);

  const adminStats = useMemo(() => ({
    total:      adminsList.length,
    complete:   adminsList.filter((a) => a.is_profile_complete).length,
    incomplete: adminsList.filter((a) => !a.is_profile_complete).length,
  }), [adminsList]);

  const userStats = useMemo(() => ({
    total:    usersList.length,
    verified: usersList.filter((u) => u.is_verified).length,
    pending:  usersList.filter((u) => !u.is_verified).length,
  }), [usersList]);

  return (
    <div className="h-screen bg-[#F7F8FC] flex flex-row overflow-hidden text-black font-sans">

      <Sidebar
        activeTab={activeTab}
        onTabChange={handleTabChange}
        user={user}
        onLogout={handleLogout}
      />

      <main className="flex-1 overflow-y-auto p-6 md:p-10">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8"
        >
          <div>
            <h1 className="text-3xl font-black text-slate-800 tracking-tight">
              {activeTab === "admin" ? "Manajemen Admin & Staff" : "Manajemen Warga"}
            </h1>
            <p className="text-slate-500 text-sm mt-1 flex items-center gap-1.5">
              <span className="text-slate-400">Super Admin</span>
              <ChevronRight size={14} className="text-slate-300" />
              <span>{activeTab === "admin" ? "Admin & Staff" : "Warga / Users"}</span>
            </p>
          </div>
          <div className="flex gap-3">
            <motion.button
              whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              onClick={() => refreshData()}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 shadow-sm transition"
            >
              <RotateCcw size={16} /> Refresh
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              onClick={() => { setEditData(null); setAccountModalOpen(true); }}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-200 transition"
            >
              <Plus size={18} /> Tambah Pengguna
            </motion.button>
          </div>
        </motion.div>

        {/* Stat Cards */}
        <AnimatePresence mode="wait">
          {activeTab === "admin" ? (
            <motion.div key="admin-stats" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8"
            >
              <StatCard icon={<Shield size={22} className="text-blue-600" />} label="Total Admin & Staff" value={adminStats.total} color="bg-blue-50" iconColor="text-blue-600" delay={0.08} />
              <StatCard icon={<UserCheck size={22} className="text-green-600" />} label="Profil Lengkap" value={adminStats.complete} color="bg-green-50" iconColor="text-green-600" delay={0.14} />
              <StatCard icon={<UserX size={22} className="text-amber-500" />} label="Belum Lengkap" value={adminStats.incomplete} color="bg-amber-50" iconColor="text-amber-500" delay={0.2} />
            </motion.div>
          ) : (
            <motion.div key="user-stats" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8"
            >
              <StatCard icon={<Users size={22} className="text-blue-600" />} label="Total Warga Terdaftar" value={userStats.total} color="bg-blue-50" iconColor="text-blue-600" delay={0.08} />
              <StatCard icon={<UserCheck size={22} className="text-green-600" />} label="Terverifikasi" value={userStats.verified} color="bg-green-50" iconColor="text-green-600" delay={0.14} />
              <StatCard icon={<UserX size={22} className="text-amber-500" />} label="Menunggu Verifikasi" value={userStats.pending} color="bg-amber-50" iconColor="text-amber-500" delay={0.2} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Table Card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.28 }}
          className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden"
        >
          {/* Filter Bar */}
          <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row gap-3 items-start md:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-2.5 text-slate-400" size={17} />
              <input
                type="text"
                placeholder={activeTab === "admin" ? "Cari nama atau email admin..." : "Cari nama, email atau no rumah..."}
                className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-400 transition bg-slate-50 focus:bg-white"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            {activeTab === "admin" && (
              <div className="relative shrink-0">
                <SlidersHorizontal size={15} className="absolute left-3 top-3 text-slate-400" />
                <select
                  className="pl-9 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm bg-white outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-400 transition cursor-pointer font-medium text-slate-600"
                  value={adminStatusFilter}
                  onChange={(e) => setAdminStatusFilter(e.target.value)}
                >
                  <option value="all">Semua Profil</option>
                  <option value="complete">Profil Lengkap</option>
                  <option value="incomplete">Belum Lengkap</option>
                </select>
              </div>
            )}
          </div>

          <AnimatePresence mode="wait">

            {/* ── Tabel Admin ── */}
            {activeTab === "admin" && (
              <motion.div key="admin-table" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-slate-400 text-[11px] font-extrabold uppercase border-b border-slate-100 tracking-wider">
                        <th className="px-6 py-4">Akun Utama</th>
                        <th className="px-6 py-4">Kontak Pribadi</th>
                        <th className="px-6 py-4 text-center">Role</th>
                        <th className="px-6 py-4 text-center">Status Profil</th>
                        <th className="px-6 py-4 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {loading ? (
                        <tr><td colSpan="5" className="py-20 text-center">
                          <Loader2 className="animate-spin mx-auto text-blue-400" size={32} />
                          <p className="text-slate-400 text-sm mt-3">Memuat data...</p>
                        </td></tr>
                      ) : filteredAdmins.length === 0 ? (
                        <tr><td colSpan="5" className="py-20 text-center">
                          <Shield size={36} className="mx-auto text-slate-200 mb-2" />
                          <p className="text-slate-400 italic text-sm">Tidak ada data administrator ditemukan</p>
                        </td></tr>
                      ) : (
                        filteredAdmins.map((admin, i) => (
                          <motion.tr key={admin.id} custom={i} variants={rowVariants} initial="hidden" animate="visible"
                            className="hover:bg-blue-50/30 group transition-colors"
                          >
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <UserAvatar user={admin} />
                                <div>
                                  <div className="text-sm font-bold text-slate-800">{admin.name || "Menunggu Onboarding"}</div>
                                  <div className="text-[11px] text-slate-400 mt-0.5">{admin.email}</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-xs text-slate-600">
                              <div>{admin.personal_email || <span className="text-slate-300 italic">-</span>}</div>
                              <div className="text-slate-400 mt-0.5">{admin.personal_phone || <span className="text-slate-300 italic">-</span>}</div>
                            </td>
                            <td className="px-6 py-4 text-center">
                              <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold tracking-wider bg-blue-50 text-blue-700 border border-blue-100">
                                {admin.role.toUpperCase()}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-center">
                              <OnboardingBadge isComplete={admin.is_profile_complete} />
                            </td>
                            <td className="px-6 py-4 text-right">
                              <div className="flex justify-end gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                                  onClick={() => { setEditData(admin); setAccountModalOpen(true); }}
                                  className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                                >
                                  <Pencil size={15} />
                                </motion.button>
                                <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                                  onClick={() => handleDeleteAccount(admin.id, admin.name, admin.role)}
                                  className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                                >
                                  <Trash2 size={15} />
                                </motion.button>
                              </div>
                            </td>
                          </motion.tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {/* ── Tabel Warga ── */}
            {activeTab === "user" && (
              <motion.div key="user-table" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-slate-400 text-[11px] font-extrabold uppercase border-b border-slate-100 tracking-wider">
                        <th className="px-6 py-4">Nama Lengkap & Kontak</th>
                        <th className="px-6 py-4 text-center">No. Rumah</th>
                        <th className="px-6 py-4 text-center">Status Verifikasi</th>
                        <th className="px-6 py-4 text-center">Rekap Pengaduan</th>
                        <th className="px-6 py-4 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {loading ? (
                        <tr><td colSpan="5" className="py-20 text-center">
                          <Loader2 className="animate-spin mx-auto text-blue-400" size={32} />
                          <p className="text-slate-400 text-sm mt-3">Memuat data warga...</p>
                        </td></tr>
                      ) : filteredCitizens.length === 0 ? (
                        <tr><td colSpan="5" className="py-20 text-center">
                          <Users size={36} className="mx-auto text-slate-200 mb-2" />
                          <p className="text-slate-400 italic text-sm">Tidak ada data warga ditemukan</p>
                        </td></tr>
                      ) : (
                        filteredCitizens.map((u, i) => {
                          const totalUserReports = reports.filter((r) => Number(r.user_id) === Number(u.id)).length;
                          return (
                            <motion.tr key={u.id} custom={i} variants={rowVariants} initial="hidden" animate="visible"
                              className="hover:bg-blue-50/30 group transition-colors"
                            >
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                  <UserAvatar user={u} />
                                  <div>
                                    <div className="text-sm font-bold text-slate-800">{u.name || "Warga Tanpa Nama"}</div>
                                    <div className="text-[11px] text-slate-400 mt-0.5">{u.email}</div>
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-4 text-center">
                                {u.nomor_rumah ? (
                                  <span className="inline-flex items-center gap-1 bg-slate-100 px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-700 border border-slate-200">
                                    <Home size={12} className="text-slate-400" /> {u.nomor_rumah}
                                  </span>
                                ) : (
                                  <span className="text-slate-300 italic text-xs">Belum diisi</span>
                                )}
                              </td>
                              <td className="px-6 py-4 text-center">
                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-tight border ${
                                  u.is_verified
                                    ? "bg-green-50 text-green-700 border-green-200"
                                    : "bg-amber-50 text-amber-700 border-amber-200"
                                }`}>
                                  <span className={`w-1.5 h-1.5 rounded-full ${u.is_verified ? "bg-green-500" : "bg-amber-400 animate-pulse"}`} />
                                  {u.is_verified ? "Terverifikasi" : "Pending"}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-center">
                                <motion.button
                                  whileHover={totalUserReports > 0 ? { scale: 1.05 } : {}}
                                  onClick={() => { if (totalUserReports > 0) { setSelectedUserReport(u); setReportPopupOpen(true); } }}
                                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                                    totalUserReports > 0
                                      ? "bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200 shadow-sm cursor-pointer"
                                      : "bg-slate-50 text-slate-300 border-slate-100 cursor-default"
                                  }`}
                                >
                                  <FileText size={12} /> {totalUserReports} Laporan
                                </motion.button>
                              </td>
                              <td className="px-6 py-4 text-right">
                                <div className="flex justify-end gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                                    onClick={() => { setEditData(u); setAccountModalOpen(true); }}
                                    className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                                  >
                                    <Pencil size={15} />
                                  </motion.button>
                                  <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                                    onClick={() => handleDeleteAccount(u.id, u.name, u.role)}
                                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                                  >
                                    <Trash2 size={15} />
                                  </motion.button>
                                </div>
                              </td>
                            </motion.tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </motion.div>
      </main>

      {/* ── Modals ── */}
      <AccountModal
        isOpen={accountModalOpen}
        onClose={() => { setAccountModalOpen(false); setEditData(null); }}
        onSuccess={() => refreshData()}
        editData={editData}
        activeTab={activeTab}
      />
      <UserReportsPopupModal
        isOpen={reportPopupOpen}
        onClose={() => { setReportPopupOpen(false); setSelectedUserReport(null); }}
        userData={selectedUserReport}
        allReports={reports}
        onOpenMedia={(src) => { setLightboxSrc(src); setLightboxOpen(true); }}
      />
      <AnimatePresence>
        {lightboxOpen && (
          <MediaLightbox
            src={lightboxSrc}
            isOpen={lightboxOpen}
            onClose={() => { setLightboxOpen(false); setLightboxSrc(null); }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}