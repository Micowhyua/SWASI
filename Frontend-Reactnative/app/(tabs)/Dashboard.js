// app/(tabs)/Dashboard.jsx
import React, { useEffect, useRef, useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StatusBar,
  Modal,
  RefreshControl,
  StyleSheet,
  Platform,
  Alert,
  Image,
} from "react-native";
import {
  Home,
  User,
  Plus,
  LogOut,
  BarChart2,
  CheckCircle,
} from "lucide-react-native";
import { useRouter, useFocusEffect } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getSocket } from "../../socket/socket";
import { apiFetch } from "../../socket/api";
import ReportCard from "../../components/ReportCard";
import CommentSection from "../../components/CommentSection";
import ChatWidget from "../../components/ChatWidget";
import TopReportsWidget from "../../components/TopReportsWidget";

// ─── Config ───────────────────────────────────────────────────────────────────
const BASE_URL = (process.env.EXPO_PUBLIC_API_URL ?? "http://172.20.10.2:5000").replace(/\/$/, "");

const fixPhotoUrl = (url) => {
  if (!url) return null;
  if (url.startsWith("/")) return `${BASE_URL}${url}`;
  if (/^https?:\/\/(localhost|127\.0\.0\.1)/.test(url)) {
    const host = BASE_URL.replace(/^(https?:\/\/[^/]+).*/, "$1");
    return url.replace(/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/, host);
  }
  return url;
};

// ─── ListHeader ───────────────────────────────────────────────────────────────
function DashboardHeader({ totalReports, approvedReports }) {
  return (
    <View>
      <View style={styles.statsStrip}>
        <View style={styles.statItem}>
          <BarChart2 size={14} color="#4f46e5" />
          <Text style={styles.statValue}>{totalReports}</Text>
          <Text style={styles.statLabel}>Aduan</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <CheckCircle size={14} color="#22c55e" />
          <Text style={[styles.statValue, { color: "#15803d" }]}>
            {approvedReports}
          </Text>
          <Text style={styles.statLabel}>Disetujui</Text>
        </View>
      </View>
      <TopReportsWidget />
      <View style={styles.feedLabel}>
        <Text style={styles.feedLabelText}>Aduan Terbaru</Text>
      </View>
    </View>
  );
}

export default function DashboardScreen() {
  const router = useRouter();
  const socketRef = useRef(null);

  const [user,    setUser]    = useState(null);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [selectedReport,       setSelectedReport]       = useState(null);
  const [commentModalVisible,  setCommentModalVisible]  = useState(false);

  // ✅ Track index card yang sedang terlihat di layar
  const [visibleIndex, setVisibleIndex] = useState(0);

  // ─── Auth ─────────────────────────────────────────────────────────────────
  const handleLogout = useCallback(async () => {
    await AsyncStorage.multiRemove(["token", "user"]);
    router.replace("/(auth)/login");
  }, [router]);

  // ─── Data ─────────────────────────────────────────────────────────────────
  const fetchReports = async () => {
    try {
      const data = await apiFetch("/api/reports/public");
      setReports(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchReports();
  };

  useFocusEffect(
    useCallback(() => {
      fetchReports();
      AsyncStorage.getItem("user").then((raw) => {
        if (raw) setUser(JSON.parse(raw));
      });
    }, [])
  );

  // ─── Socket ───────────────────────────────────────────────────────────────
  useEffect(() => {
    (async () => {
      const raw = await AsyncStorage.getItem("user");
      if (!raw) { handleLogout(); return; }
      const parsedUser = JSON.parse(raw);
      setUser(parsedUser);

      if (parsedUser.role === "admin" || parsedUser.role === "super_admin") {
        router.replace("/admin");
        return;
      }

      const socket = getSocket();
      socketRef.current = socket;

      socket.on("new_report_submitted", (newReport) => {
        setReports((prev) => {
          const exists = prev.some((r) => Number(r.id) === Number(newReport.id));
          if (exists) return prev;
          return [{ ...newReport, id: Number(newReport.id) }, ...prev];
        });
      });

      socket.on("status_updated", (updated) => {
        setReports((prev) => {
          if (updated.status === "rejected")
            return prev.filter((r) => Number(r.id) !== Number(updated.id));
          return prev.map((r) =>
            Number(r.id) === Number(updated.id)
              ? { ...r, status: updated.status }
              : r
          );
        });

        setSelectedReport((prev) => {
          if (prev && Number(prev.id) === Number(updated.id)) {
            if (updated.status === "rejected") {
              setCommentModalVisible(false);
              return null;
            }
            return { ...prev, status: updated.status };
          }
          return prev;
        });

        if (updated.status === "approved") {
          Alert.alert("✅ Laporan Disetujui", `Laporan #${updated.id} telah disetujui.`);
        } else if (updated.status === "rejected") {
          Alert.alert(
            "❌ Laporan Ditolak",
            `Alasan: ${updated.rejection_reason || "Konten tidak sesuai pedoman"}`
          );
        }
      });

      return () => {
        socket.off("new_report_submitted");
        socket.off("status_updated");
      };
    })();
  }, [handleLogout]);

  // ─── Interactions ─────────────────────────────────────────────────────────
  const handleLike = async (reportId) => {
    try {
      const res = await apiFetch(`/api/reports/${reportId}/like`, { method: "POST" });
      setReports((prev) =>
        prev.map((r) =>
          r.id === reportId
            ? { ...r, likes_count: res.likes_count, is_liked: res.is_liked }
            : r
        )
      );
    } catch (e) {}
  };

  const handleFavorite = async (reportId) => {
    try {
      const res = await apiFetch(`/api/reports/${reportId}/favorite`, { method: "POST" });
      setReports((prev) =>
        prev.map((r) =>
          r.id === reportId ? { ...r, is_favorited: res.is_favorited } : r
        )
      );
    } catch (e) {}
  };

  const openReport = (report) => {
    setSelectedReport(report);
    setCommentModalVisible(true);
  };

  // ✅ Callback viewable — hanya card paling tengah/atas yang aktif
  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      // Ambil card paling atas yang terlihat
      setVisibleIndex(viewableItems[0].index ?? 0);
    }
  }).current;

  // ✅ Config: card dianggap aktif kalau 60% area-nya terlihat
  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 60,
  }).current;

  // ─── Derived stats ─────────────────────────────────────────────────────────
  const totalReports    = reports.length;
  const approvedReports = reports.filter((r) => r.status === "approved").length;
  const photoUri        = fixPhotoUrl(user?.photo_url);

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.logo}>
          SWA<Text style={styles.logoAccent}>SI</Text>
        </Text>
        <TouchableOpacity
          style={styles.profileBtn}
          onPress={() => router.push("/(tabs)/Profile")}
        >
          <View style={styles.avatar}>
            {photoUri ? (
              <Image
                key={photoUri}
                source={{ uri: photoUri }}
                style={styles.avatarImage}
                onError={() => {}}
              />
            ) : (
              <Text style={styles.avatarText}>
                {user?.name?.charAt(0)?.toUpperCase() || "U"}
              </Text>
            )}
          </View>
        </TouchableOpacity>
      </View>

      {/* Feed */}
      <FlatList
        data={reports}
        keyExtractor={(item) => item.id.toString()}
        ListHeaderComponent={
          <DashboardHeader
            totalReports={totalReports}
            approvedReports={approvedReports}
          />
        }
        // ✅ Kirim isCardActive: hanya index yang visible = true
        renderItem={({ item, index }) => (
          <ReportCard
            report={item}
            onComment={openReport}
            onLike={handleLike}
            onFavorite={handleFavorite}
            isCardActive={index === visibleIndex}
          />
        )}
        // ✅ Pasang viewable tracker
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["#4f46e5"]}
            tintColor="#4f46e5"
          />
        }
        ListEmptyComponent={
          !loading ? (
            <View style={styles.emptyWrapper}>
              <Text style={styles.emptyText}>Belum ada laporan.</Text>
            </View>
          ) : null
        }
        contentContainerStyle={{ paddingBottom: 120 }}
      />

      {/* Bottom nav */}
      <View style={styles.bottomNav}>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => router.push("/(tabs)/Dashboard")}
        >
          <Home size={22} color="#4f46e5" />
          <Text style={[styles.navLabel, { color: "#4f46e5" }]}>Beranda</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navFab}
          onPress={() => router.push("/(tabs)/CreateReport")}
        >
          <Plus size={26} color="#fff" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => router.push("/(tabs)/Profile")}
        >
          <User size={22} color="#94a3b8" />
          <Text style={styles.navLabel}>Profil</Text>
        </TouchableOpacity>
      </View>

      {/* Logout */}
      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <LogOut size={16} color="#94a3b8" />
      </TouchableOpacity>

      {/* Comment Modal */}
      <Modal
        visible={commentModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setCommentModalVisible(false)}
      >
        <CommentSection
          reportId={selectedReport?.id}
          currentUser={user}
          socket={socketRef.current}
          visible={commentModalVisible}
          onClose={() => setCommentModalVisible(false)}
        />
      </Modal>

      {user && <ChatWidget user={user} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    paddingHorizontal: 18,
    paddingTop: Platform.OS === "ios" ? 56 : 18,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  logo:        { fontSize: 22, fontWeight: "900", color: "#111827", letterSpacing: -0.5 },
  logoAccent:  { color: "#4f46e5" },
  profileBtn:  { padding: 2 },
  avatar:      { width: 36, height: 36, borderRadius: 18, backgroundColor: "#eef2ff", alignItems: "center", justifyContent: "center", overflow: "hidden" },
  avatarImage: { width: 36, height: 36, borderRadius: 18 },
  avatarText:  { color: "#4f46e5", fontWeight: "800", fontSize: 15 },

  statsStrip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 24,
    backgroundColor: "#fff",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  statItem:   { flexDirection: "row", alignItems: "center", gap: 5 },
  statValue:  { fontSize: 15, fontWeight: "900", color: "#1e293b" },
  statLabel:  { fontSize: 11, color: "#64748b", fontWeight: "600" },
  statDivider:{ width: 1, height: 20, backgroundColor: "#e2e8f0" },

  feedLabel: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: "#f8fafc",
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  feedLabelText: { fontSize: 13, fontWeight: "800", color: "#475569", letterSpacing: 0.2 },

  emptyWrapper: { padding: 48, alignItems: "center" },
  emptyText:    { color: "#94a3b8", fontSize: 14, fontWeight: "600" },

  bottomNav: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: Platform.OS === "ios" ? 84 : 64,
    backgroundColor: "#fff",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingBottom: Platform.OS === "ios" ? 20 : 0,
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 12,
  },
  navItem:  { alignItems: "center", gap: 2 },
  navLabel: { fontSize: 10, fontWeight: "700", color: "#94a3b8" },
  navFab: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: "#4f46e5",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Platform.OS === "ios" ? 10 : 16,
    shadowColor: "#4f46e5",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 10,
  },
  logoutBtn: {
    position: "absolute",
    top: Platform.OS === "ios" ? 60 : 20,
    right: 60,
    padding: 8,
  },
});