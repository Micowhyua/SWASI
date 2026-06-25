"use client";
import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import { API, authHeader } from "../../components/dashboard/profile/api";
import { ProfileCard }   from "../../components/dashboard/profile/cardprofile";
import { ReportList }    from "../../components/dashboard/profile/Listreport";
import { SettingsMenu }  from "../../components/dashboard/profile/SettingsMenu";
import { PhotoModal }    from "../../components/dashboard/profile/PhotoModal";
import { AccountModal }  from "../../components/dashboard/profile/akunmodal";
import { PasswordModal } from "../../components/dashboard/profile/PasswordModal";
import { useProfileSync } from "../../components/dashboard/Profile/useProfileSync";

// ─── Animasi ──────────────────────────────────────────────────────────────────
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.12 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 100, damping: 15 },
  },
};

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function ProfilePage() {
  const router = useRouter();

  const [user, setUser]       = useState(null);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  const [token, setToken]     = useState(null);
  const [modal, setModal]     = useState(null);

  // ── Load awal ───────────────────────────────────────────────────────────────
  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const storedUser  = localStorage.getItem("user");
    if (!storedToken || !storedUser) { router.replace("/login"); return; }

    try {
      const parsed = JSON.parse(storedUser);
      setUser(parsed);
      setToken(storedToken);

      Promise.all([
        axios
          .get(`${API}/api/profile/me`, { headers: authHeader(storedToken) })
          .then(({ data }) => {
            const fresh = { ...parsed, ...data };
            setUser(fresh);
            localStorage.setItem("user", JSON.stringify(fresh));
          })
          .catch(() => {}),

        axios
          .get(`${API}/api/reports/me`, { headers: authHeader(storedToken) })
          .then(({ data }) => setReports(data))
          .catch((err) => { if (err.response?.status === 401) router.push("/login"); }),
      ]).finally(() => setLoading(false));
    } catch {
      router.replace("/login");
    }
  }, [router]);

  // ── patchUser: update state + localStorage ──────────────────────────────────
  const patchUser = useCallback((patch) => {
    setUser((prev) => {
      const updated = { ...prev, ...patch };
      localStorage.setItem("user", JSON.stringify(updated));
      return updated;
    });
  }, []);

  // ── Polling otomatis setiap 5 detik ─────────────────────────────────────────
  // Jika foto diubah dari React Native (atau tab/device lain),
  // halaman ini otomatis update tanpa perlu refresh.
  useProfileSync(token, (freshData) => {
    patchUser({ photo_url: freshData.photo_url });
  });

  // ── Logout ──────────────────────────────────────────────────────────────────
  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    router.replace("/login");
  };

  // ── Loading screen ──────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-slate-50">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-3"
        >
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-indigo-600 border-t-transparent" />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/60 text-slate-900 pb-20 antialiased font-sans overflow-x-hidden">

      {/* Navbar */}
      <motion.nav
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-slate-100 z-40 px-6 py-3 flex items-center justify-between shadow-sm"
      >
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push("/dashboard")}
            className="p-2 hover:bg-slate-100 rounded-xl transition text-slate-600"
          >
            <ChevronLeft size={20} />
          </button>
          <span className="h-5 w-px bg-slate-200 hidden sm:block" />
          <span className="font-semibold text-slate-800 text-sm tracking-tight hidden sm:block">
            Console Panel
          </span>
        </div>

        <span className="font-bold text-slate-900 text-base tracking-tight">Ringkasan Akun</span>

        <SettingsMenu
          user={user}
          onPhoto={()    => setModal("photo")}
          onAccount={()  => setModal("account")}
          onPassword={() => setModal("password")}
          onLogout={logout}
        />
      </motion.nav>

      {/* Body */}
      <div className="max-w-6xl mx-auto px-4 mt-8">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          <motion.div variants={itemVariants} className="lg:col-span-4">
            <ProfileCard
              user={user}
              reports={reports}
              onPhotoClick={() => setModal("photo")}
              onAccountClick={() => setModal("account")}
            />
          </motion.div>

          <motion.div variants={itemVariants} className="lg:col-span-8">
            <ReportList
              reports={reports}
              activeTab={activeTab}
              onTabChange={setActiveTab}
            />
          </motion.div>
        </motion.div>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {modal === "photo" && (
          <PhotoModal
            open={true}
            onClose={() => setModal(null)}
            user={user}
            token={token}
            onUpdated={patchUser}
          />
        )}
        {modal === "account" && (
          <AccountModal
            open={true}
            onClose={() => setModal(null)}
            user={user}
            token={token}
            onUpdated={patchUser}
          />
        )}
        {modal === "password" && (
          <PasswordModal
            open={true}
            onClose={() => setModal(null)}
            user={user}
            token={token}
          />
        )}
      </AnimatePresence>
    </div>
  );
}