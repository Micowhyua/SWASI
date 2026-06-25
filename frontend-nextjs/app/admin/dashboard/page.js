// app/admin/dashboard/page.jsx  (atau sesuai struktur Next.js kamu)
"use client";
import { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import io from "socket.io-client";
import {
  FileText,
  CheckCircle,
  Clock,
  XCircle,
  Users,
  ShieldAlert,
} from "lucide-react";

// Components
import { Sidebar }          from "../../../components/admin/dashboard/Sidebar";
import { DashboardHeader }  from "../../../components/admin/dashboard/DashboardHeader";
import { StatCard }         from "../../../components/admin/dashboard/StatCard";
import { FilterBar }        from "../../../components/admin/dashboard/FilterBar";
import { ReportCard }       from "../../../components/admin/dashboard/ReportCard";
import { AdminCard }        from "../../../components/admin/dashboard/AdminCard";
import { MapModal }         from "../../../components/admin/dashboard/MapModal";
import { LoadingScreen }    from "../../../components/admin/dashboard/LoadingScreen";
import DashboardChartModal  from "../../../components/DashboardChartModal";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function AdminDashboard() {
  const router = useRouter();

  const [activeTab, setActiveTab]           = useState("reports");
  const [reports, setReports]               = useState([]);
  const [admins, setAdmins]                 = useState([]);
  const [loading, setLoading]               = useState(true);
  const [user, setUser]                     = useState(null);
  const [searchTerm, setSearchTerm]         = useState("");
  const [filterStatus, setFilterStatus]     = useState("all");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterPriority, setFilterPriority] = useState("all");
  const [mapReport, setMapReport]           = useState(null);
  const [isChartModalOpen, setIsChartModalOpen] = useState(false);

  // ─── Socket.io ──────────────────────────────────────────────────────────────
  useEffect(() => {
    const socket = io(API_BASE_URL);

    socket.on("new_report_submitted", (data) => {
      setReports((prev) => {
        if (prev.some((r) => Number(r.id) === Number(data.id))) return prev;
        return [{ ...data, id: Number(data.id) }, ...prev];
      });
    });

    socket.on("status_updated", (data) => {
      setReports((prev) =>
        prev.map((r) =>
          Number(r.id) === Number(data.id)
            ? { ...r, status: data.status, rejection_reason: data.rejection_reason }
            : r
        )
      );
    });

    socket.on("admin_onboarded", (data) => {
      setAdmins((prev) =>
        prev.map((a) =>
          Number(a.id) === Number(data.admin.id)
            ? { ...a, ...data.admin, onboarding_status: "active" }
            : a
        )
      );
    });

    return () => {
      socket.off("new_report_submitted");
      socket.off("status_updated");
      socket.off("admin_onboarded");
      socket.disconnect();
    };
  }, []);

  // ─── Auth + Fetch ────────────────────────────────────────────────────────────
  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    const token      = localStorage.getItem("token");

    if (!token || (storedUser?.role !== "admin" && storedUser?.role !== "super_admin")) {
      alert("Akses Ditolak! Anda bukan Admin.");
      router.push("/login");
    } else {
      setUser(storedUser);
      fetchAllData(storedUser);
    }
  }, [router]);

  const fetchAllData = async (storedUser) => {
    try {
      const token = localStorage.getItem("token");

      const reportsRes = await axios.get(`${API_BASE_URL}/api/reports/all`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setReports(reportsRes.data);

      if (storedUser?.role === "super_admin") {
        const adminsRes = await axios.get(`${API_BASE_URL}/api/admins`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setAdmins(adminsRes.data);
      }
    } catch (error) {
      console.error("Gagal ambil data:", error);
    } finally {
      setLoading(false);
    }
  };

  // ─── Update Status ───────────────────────────────────────────────────────────
  const updateStatus = async (id, newStatus) => {
    let reason = null;
    if (newStatus === "rejected") {
      const confirmReject = confirm(
        "Maaf untuk laporan anda kami tolak dikarenakan mengandung konten AI. Lanjutkan?"
      );
      if (!confirmReject) return;
      reason = "Maaf untuk laporan anda kami tolak dikarenakan mengandung konten AI";
    } else {
      if (!confirm(`Ubah status ke ${newStatus}?`)) return;
    }

    try {
      const token = localStorage.getItem("token");
      await axios.patch(
        `${API_BASE_URL}/api/reports/${id}/status`,
        { status: newStatus, reason },
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch {
      alert("Gagal update status");
    }
  };

  // ─── Tab Change ──────────────────────────────────────────────────────────────
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setFilterStatus("all");
    setFilterCategory("all");
    setFilterPriority("all");
    setSearchTerm("");
  };

  // ─── Filtered Lists ──────────────────────────────────────────────────────────
  const filteredReports = useMemo(() => {
    if (activeTab !== "reports") return [];
    let result = [...reports];
    if (filterStatus !== "all")   result = result.filter((r) => r.status === filterStatus);
    if (filterCategory !== "all") result = result.filter((r) => r.category === filterCategory);
    if (filterPriority !== "all") result = result.filter((r) => r.priority === filterPriority);
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        (r) =>
          r.title?.toLowerCase().includes(term) ||
          r.user_name?.toLowerCase().includes(term) ||
          r.description?.toLowerCase().includes(term)
      );
    }
    return result;
  }, [reports, filterStatus, filterCategory, filterPriority, searchTerm, activeTab]);

  const filteredAdmins = useMemo(() => {
    if (activeTab !== "admins") return [];
    let result = [...admins];
    if (filterStatus !== "all") result = result.filter((a) => a.onboarding_status === filterStatus);
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        (a) =>
          a.name?.toLowerCase().includes(term) ||
          a.email?.toLowerCase().includes(term) ||
          a.personal_phone?.toLowerCase().includes(term)
      );
    }
    return result;
  }, [admins, filterStatus, searchTerm, activeTab]);

  // ─── Stats ───────────────────────────────────────────────────────────────────
  const reportStats = useMemo(() => ({
    total:    reports.length,
    pending:  reports.filter((r) => r.status === "pending").length,
    approved: reports.filter((r) => r.status === "approved").length,
    rejected: reports.filter((r) => r.status === "rejected").length,
  }), [reports]);

  const adminStats = useMemo(() => ({
    total:      admins.length,
    active:     admins.filter((a) => a.onboarding_status === "active").length,
    incomplete: admins.filter((a) => a.onboarding_status === "incomplete").length,
  }), [admins]);

  // ─── Render ──────────────────────────────────────────────────────────────────
  if (loading) return <LoadingScreen />;

  return (
    <div className="h-screen bg-slate-50 flex flex-row overflow-hidden text-black">
      {/* Map Modal */}
      <MapModal report={mapReport} onClose={() => setMapReport(null)} />

      {/* Sidebar */}
      <Sidebar activeTab={activeTab} onTabChange={handleTabChange} user={user} />

      {/* Main */}
      <main className="flex-1 overflow-y-auto p-4 md:p-10">

        {/* Header */}
        <DashboardHeader
          activeTab={activeTab}
          user={user}
          reportStats={reportStats}
          adminStats={adminStats}
          onOpenChart={() => setIsChartModalOpen(true)}
        />

        {/* Stat Cards */}
        <AnimatePresence mode="wait">
          {activeTab === "reports" ? (
            <motion.div
              key="report-stats"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-10"
            >
              <StatCard icon={<FileText   className="text-blue-600"  />} label="Total Aduan"  value={reportStats.total}    color="bg-blue-50"  delay={0.1} />
              <StatCard icon={<Clock      className="text-orange-600"/>} label="Menunggu"     value={reportStats.pending}  color="bg-orange-50" delay={0.17} />
              <StatCard icon={<CheckCircle className="text-green-600"/>} label="Disetujui"   value={reportStats.approved} color="bg-green-50" delay={0.24} />
              <StatCard icon={<XCircle    className="text-red-600"   />} label="Ditolak"      value={reportStats.rejected} color="bg-red-50"   delay={0.31} />
            </motion.div>
          ) : (
            <motion.div
              key="admin-stats"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10"
            >
              <StatCard icon={<Users        className="text-blue-600"  />} label="Total Pasukan Admin"   value={adminStats.total}      color="bg-blue-50"   delay={0.1} />
              <StatCard icon={<CheckCircle  className="text-green-600" />} label="Onboarding Aktif"      value={adminStats.active}     color="bg-green-50"  delay={0.17} />
              <StatCard icon={<ShieldAlert  className="text-orange-600"/>} label="Profil Belum Lengkap"  value={adminStats.incomplete} color="bg-orange-50" delay={0.24} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Filter Bar */}
        <FilterBar
          activeTab={activeTab}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          filterStatus={filterStatus}
          setFilterStatus={setFilterStatus}
          filterCategory={filterCategory}
          setFilterCategory={setFilterCategory}
          filterPriority={filterPriority}
          setFilterPriority={setFilterPriority}
        />

        {/* Content */}
        <AnimatePresence mode="wait">
          {activeTab === "reports" ? (
            <motion.div
              key="reports-list"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-5"
            >
              {filteredReports.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-16 bg-white border border-dashed border-slate-200 rounded-[2rem] text-slate-400 font-bold"
                >
                  Tidak ada laporan yang sesuai filter.
                </motion.div>
              ) : (
                filteredReports.map((report, index) => (
                  <ReportCard
                    key={report.id}
                    report={report}
                    index={index}
                    onShowMap={setMapReport}
                    onUpdateStatus={updateStatus}
                  />
                ))
              )}
            </motion.div>
          ) : (
            <motion.div
              key="admins-list"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-5"
            >
              {filteredAdmins.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-10 bg-white border border-dashed rounded-[2rem] text-slate-400 font-bold"
                >
                  Tidak ada data admin ditemukan.
                </motion.div>
              ) : (
                filteredAdmins.map((admin, index) => (
                  <AdminCard key={admin.id} admin={admin} index={index} />
                ))
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Chart Modal */}
      <DashboardChartModal
        isOpen={isChartModalOpen}
        onClose={() => setIsChartModalOpen(false)}
      />
    </div>
  );
}