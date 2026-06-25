import React, { useEffect, useState, useCallback, useRef } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Platform,
  Animated,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { router } from "expo-router";
// ─── Components ───────────────────────────────────────────────────────────────
import Avatar       from "../../components/profile/Avatar";
import ProfileCard  from "../../components/profile/ProfileCard";
import ReportList   from "../../components/profile/ReportList";
import PhotoModal   from "../../components/profile/PhotoModal";
import AccountModal from "../../components/profile/AccountModal";
import PasswordModal from "../../components/profile/PasswordModal";

// ─── Config ───────────────────────────────────────────────────────────────────
import { API, authHeader, fixPhotoUrl, C } from "../../components/profile/config";

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function ProfileScreen({ navigation }) {
  const [user, setUser]         = useState(null);
  const [reports, setReports]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  const [token, setToken]       = useState(null);
  const [modal, setModal]       = useState(null); // "photo" | "account" | "password" | "settings"

  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const init = async () => {
      try {
        const storedToken = await AsyncStorage.getItem("token");
        const storedUser  = await AsyncStorage.getItem("user");
        if (!storedToken || !storedUser) {
          navigation?.replace("Login");
          return;
        }
        const parsed = JSON.parse(storedUser);
        if (parsed.photo_url) parsed.photo_url = fixPhotoUrl(parsed.photo_url);
        setUser(parsed);
        setToken(storedToken);

        await Promise.all([
          axios
            .get(`${API}/api/profile/me`, { headers: authHeader(storedToken) })
            .then(({ data }) => {
              const fresh = { ...parsed, ...data, photo_url: fixPhotoUrl(data.photo_url) };
              setUser(fresh);
              AsyncStorage.setItem("user", JSON.stringify(fresh));
            })
            .catch(() => {}),
          axios
            .get(`${API}/api/reports/me`, { headers: authHeader(storedToken) })
            .then(({ data }) => setReports(data))
            .catch((err) => {
              if (err.response?.status === 401) navigation?.replace("Login");
            }),
        ]);
      } catch {
        navigation?.replace("Login");
      } finally {
        setLoading(false);
        Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();
      }
    };
    init();

    // ── Polling setiap 5 detik: sinkronisasi foto profil antar sesi ───────────
    const pollRef = { interval: null, token: null, lastPhotoUrl: null };
    const stripTs = (u) => u?.replace(/[?&]t=\d+/, "") ?? null;

    const startPolling = async () => {
      const t = await AsyncStorage.getItem("token");
      if (!t) return;
      pollRef.token = t;

      pollRef.interval = setInterval(async () => {
        try {
          const { data } = await axios.get(`${API}/api/profile/me`, {
            headers: authHeader(pollRef.token),
          });
          const newPhotoUrl = fixPhotoUrl(data.photo_url);
          if (stripTs(newPhotoUrl) !== stripTs(pollRef.lastPhotoUrl)) {
            pollRef.lastPhotoUrl = newPhotoUrl;
            setUser((prev) => {
              if (stripTs(fixPhotoUrl(prev?.photo_url)) === stripTs(newPhotoUrl)) return prev;
              const updated = { ...prev, ...data, photo_url: fixPhotoUrl(data.photo_url, true) };
              AsyncStorage.setItem("user", JSON.stringify(updated));
              return updated;
            });
          }
        } catch {
          // silent — jangan crash app jika polling gagal
        }
      }, 5000);
    };

    startPolling();
    return () => { if (pollRef.interval) clearInterval(pollRef.interval); };
  }, []);

  // ── Patch user state & AsyncStorage sekaligus ─────────────────────────────
  const patchUser = useCallback((patch) => {
    setUser((prev) => {
      const safePatch = patch.photo_url !== undefined
        ? { ...patch, photo_url: fixPhotoUrl(patch.photo_url) }
        : patch;
      const updated = { ...prev, ...safePatch };
      AsyncStorage.setItem("user", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const logout = async () => {
    await AsyncStorage.multiRemove(["user", "token"]);
    navigation?.replace("Login");
  };

  // ── Navigasi ke detail report ─────────────────────────────────────────────
  // Pastikan nama route "ReportDetail" sudah terdaftar di navigator Anda
  const handleReportPress = useCallback((report) => {
    navigation?.navigate("ReportDetail", { reportId: report.id, report });
  }, [navigation]);

  if (loading) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator size="large" color={C.blue600} />
      </View>
    );
  }

  return (
    <Animated.View style={[styles.screen, { opacity: fadeAnim }]}>
      {/* ── Navbar ─────────────────────────────────────────────────────────── */}
      <View style={styles.navbar}>
       <TouchableOpacity
            onPress={() => router.replace("/(tabs)/Dashboard")}
            style={styles.navBack}
          >
            <Text style={styles.navBackIcon}>‹</Text>
          </TouchableOpacity>
        <Text style={styles.navTitle}>Ringkasan Akun</Text>
        <TouchableOpacity onPress={() => setModal("settings")} style={styles.navSettings}>
          <Text style={{ fontSize: 20 }}>⚙️</Text>
        </TouchableOpacity>
      </View>

      {/* ── Settings Bottom Sheet ──────────────────────────────────────────── */}
      <Modal
        visible={modal === "settings"}
        transparent
        animationType="slide"
        onRequestClose={() => setModal(null)}
      >
        <Pressable style={styles.backdrop} onPress={() => setModal(null)}>
          <Pressable style={[styles.sheet, { paddingBottom: 40 }]}>
            <View style={styles.handle} />

            {/* Mini profile header */}
            <View style={styles.settingsHeader}>
              <Avatar user={user} size="sm" />
              <View style={{ marginLeft: 12, flex: 1 }}>
                <Text style={styles.settingsName}  numberOfLines={1}>{user?.name}</Text>
                <Text style={styles.settingsEmail} numberOfLines={1}>
                  {user?.email ?? user?.phone ?? "—"}
                </Text>
              </View>
            </View>

            <View style={styles.settingsDivider} />

            {[
              { icon: "📷", label: "Ubah Foto Profil",   key: "photo" },
              { icon: "👤", label: "Manajemen Akun",      key: "account" },
              { icon: "🔒", label: "Kredensial Keamanan", key: "password" },
            ].map(({ icon, label, key }) => (
              <TouchableOpacity key={key} style={styles.settingsItem} onPress={() => setModal(key)}>
                <Text style={styles.settingsIcon}>{icon}</Text>
                <Text style={styles.settingsLabel}>{label}</Text>
              </TouchableOpacity>
            ))}

            <View style={styles.settingsDivider} />

            <TouchableOpacity style={styles.settingsItem} onPress={logout}>
              <Text style={styles.settingsIcon}>🚪</Text>
              <Text style={[styles.settingsLabel, { color: C.red, fontWeight: "700" }]}>Keluar Sesi</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>

      {/* ── Modals ─────────────────────────────────────────────────────────── */}
      <PhotoModal
        visible={modal === "photo"}
        onClose={() => setModal(null)}
        user={user}
        token={token}
        onUpdated={patchUser}
      />
      <AccountModal
        visible={modal === "account"}
        onClose={() => setModal(null)}
        user={user}
        token={token}
        onUpdated={patchUser}
      />
      <PasswordModal
        visible={modal === "password"}
        onClose={() => setModal(null)}
        user={user}
        token={token}
      />

      {/* ── Body ───────────────────────────────────────────────────────────── */}
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <ProfileCard
          user={user}
          reports={reports}
          onPhotoPress={() => setModal("photo")}
          onAccountPress={() => setModal("account")}
        />
        <View style={{ marginTop: 20 }}>
          <ReportList
            reports={reports}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            onReportPress={handleReportPress}  // ← navigasi ke detail report
          />
        </View>
      </ScrollView>
    </Animated.View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  screen:       { flex: 1, backgroundColor: C.bg },
  loadingScreen:{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: C.bg },

  // Navbar
  navbar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: C.white,
    paddingTop: Platform.OS === "ios" ? 54 : 16,
    paddingBottom: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: C.slate100,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  navBack:     { padding: 8, borderRadius: 12, backgroundColor: C.slate100 },
  navBackIcon: { fontSize: 22, color: C.slate700, lineHeight: 24, fontWeight: "600" },
  navTitle:    { fontSize: 16, fontWeight: "700", color: C.slate900, letterSpacing: -0.3 },
  navSettings: { padding: 8, borderRadius: 12, backgroundColor: C.slate100 },

  // Body
  body: { padding: 16, paddingBottom: 40 },

  // Settings bottom sheet
  backdrop: { flex: 1, backgroundColor: "rgba(15,23,42,0.45)", justifyContent: "flex-end" },
  sheet: {
    backgroundColor: C.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderColor: C.slate100,
  },
  handle:          { width: 40, height: 4, backgroundColor: C.slate200, borderRadius: 2, alignSelf: "center", marginTop: 10, marginBottom: 4 },
  settingsHeader:  { flexDirection: "row", alignItems: "center", paddingHorizontal: 20, paddingVertical: 14 },
  settingsName:    { fontSize: 14, fontWeight: "700", color: C.slate800 },
  settingsEmail:   { fontSize: 12, color: C.slate400, marginTop: 1 },
  settingsDivider: { height: 1, backgroundColor: C.slate100, marginVertical: 4 },
  settingsItem:    { flexDirection: "row", alignItems: "center", paddingHorizontal: 20, paddingVertical: 14, gap: 14 },
  settingsIcon:    { fontSize: 18 },
  settingsLabel:   { fontSize: 14, fontWeight: "600", color: C.slate600 },
});