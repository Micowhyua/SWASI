import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  Platform,
  KeyboardAvoidingView,
  Modal,
  Animated,
} from "react-native";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";

// ─── CONFIG ───────────────────────────────────────────────────────────────────
const getApiUrl = () => {
  if (Platform.OS === "android") return "http://172.20.10.2:5000/api/auth";
  return "http://172.20.10.2:5000/api/auth";
};
const API_URL = getApiUrl();

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const post = async (path: string, data: object) => {
  const res = await axios.post(`${API_URL}${path}`, data);
  return res.data;
};

const normalizeIdentifier = (raw: string): string => {
  const trimmed = raw.trim();
  if (trimmed.includes("@")) return trimmed.toLowerCase();
  let phone = trimmed.replace(/\D/g, "");
  if (phone.startsWith("0")) phone = "62" + phone.slice(1);
  else if (phone.startsWith("8")) phone = "62" + phone;
  return phone;
};

const getRedirectPath = (user: any): string => {
  if (user.role === "super_admin") return "/(super-admin)/Dashboard";
  if (user.role === "admin") {
    return user.onboarding_status !== "active" || !user.is_profile_complete
      ? "/(admin)/onboarding"
      : "/(admin)/Dashboard";
  }
  return "/(tabs)/Dashboard";
};

// ─── FLOATING LABEL INPUT ─────────────────────────────────────────────────────
function FloatingInput({
  label,
  value,
  onChangeText,
  secureTextEntry = false,
  keyboardType = "default" as any,
  rightElement,
  onSubmitEditing,
  returnKeyType = "next" as any,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  secureTextEntry?: boolean;
  keyboardType?: any;
  rightElement?: React.ReactNode;
  onSubmitEditing?: () => void;
  returnKeyType?: any;
}) {
  const anim = useRef(new Animated.Value(value ? 1 : 0)).current;
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    Animated.timing(anim, {
      toValue: focused || value ? 1 : 0,
      duration: 180,
      useNativeDriver: false,
    }).start();
  }, [focused, value]);

  const labelTop   = anim.interpolate({ inputRange: [0, 1], outputRange: [18, 6] });
  const labelSize  = anim.interpolate({ inputRange: [0, 1], outputRange: [15, 11] });
  const labelColor = anim.interpolate({
    inputRange: [0, 1],
    outputRange: ["#94a3b8", focused ? "#2563eb" : "#64748b"],
  });

  return (
    <View style={[fi.wrapper, focused && fi.focused]}>
      <Animated.Text style={[fi.label, { top: labelTop, fontSize: labelSize, color: labelColor }]}>
        {label}
      </Animated.Text>
      <TextInput
        style={fi.input}
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize="none"
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        selectionColor="#2563eb"
        onSubmitEditing={onSubmitEditing}
        returnKeyType={returnKeyType}
      />
      {rightElement && <View style={fi.right}>{rightElement}</View>}
    </View>
  );
}

const fi = StyleSheet.create({
  wrapper: {
    backgroundColor: "#f8fafc",
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "#e2e8f0",
    paddingHorizontal: 16,
    paddingTop: 22,
    paddingBottom: 10,
    flexDirection: "row",
    alignItems: "flex-end",
    minHeight: 62,
  },
  focused: { borderColor: "#2563eb", backgroundColor: "#fff" },
  label: { position: "absolute", left: 16, fontWeight: "500" },
  input: { flex: 1, fontSize: 15, color: "#1e293b", padding: 0, height: 24 },
  right: { marginLeft: 8, justifyContent: "center" },
});

// ─── FORGOT PASSWORD MODAL ───────────────────────────────────────────────────
type ForgotStep = "method" | "otp" | "reset" | "success";

function ForgotPasswordModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const [step, setStep]             = useState<ForgotStep>("method");
  const [loading, setLoading]       = useState(false);
  const [identifier, setIdentifier] = useState("");
  const [method, setMethod]         = useState<"email" | "phone">("email");
  const [otp, setOtp]               = useState("");
  const [newPw, setNewPw]           = useState("");
  const [confirmPw, setConfirmPw]   = useState("");
  const [showPw, setShowPw]         = useState(false);

  const STEPS: ForgotStep[] = ["method", "otp", "reset", "success"];
  const next = () => setStep((s) => STEPS[STEPS.indexOf(s) + 1] as ForgotStep);

  const handleClose = () => {
    setStep("method");
    setIdentifier(""); setOtp(""); setNewPw(""); setConfirmPw("");
    onClose();
  };

  const handleSendOTP = async () => {
    if (!identifier.trim()) return;
    setLoading(true);
    try {
      await post("/forgot-password", { identifier: normalizeIdentifier(identifier), method });
      next();
    } catch (err: any) {
      Alert.alert("Gagal", err.response?.data?.message || "Gagal mengirim OTP");
    } finally { setLoading(false); }
  };

  const handleVerifyOTP = async () => {
    if (otp.length < 6) return;
    setLoading(true);
    try {
      await post("/verify-reset-otp", { identifier: normalizeIdentifier(identifier), otp });
      next();
    } catch (err: any) {
      Alert.alert("OTP Salah", err.response?.data?.message || "Kode tidak valid");
    } finally { setLoading(false); }
  };

  const handleReset = async () => {
    if (newPw.length < 8) { Alert.alert("Error", "Password minimal 8 karakter"); return; }
    if (newPw !== confirmPw) { Alert.alert("Error", "Konfirmasi password tidak cocok"); return; }
    setLoading(true);
    try {
      await post("/reset-password", { identifier: normalizeIdentifier(identifier), newPassword: newPw });
      next();
      setTimeout(handleClose, 2500);
    } catch (err: any) {
      Alert.alert("Gagal", err.response?.data?.message || "Gagal memperbarui kata sandi");
    } finally { setLoading(false); }
  };

  const titles: Record<ForgotStep, string> = {
    method: "Lupa Kata Sandi?",
    otp: "Masukkan Kode",
    reset: "Kata Sandi Baru",
    success: "Berhasil! 🎉",
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={handleClose}>
      <View style={fp.overlay}>
        <KeyboardAvoidingView
          style={{ width: "100%" }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <View style={fp.card}>
            <View style={fp.handle} />
            <View style={fp.header}>
              <Text style={fp.title}>{titles[step]}</Text>
              <TouchableOpacity onPress={handleClose} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Text style={fp.closeBtn}>✕</Text>
              </TouchableOpacity>
            </View>

            {step === "method" && (
              <View style={{ gap: 12 }}>
                <Text style={fp.sub}>Pilih cara pengiriman kode verifikasi akun Anda.</Text>
                <FloatingInput
                  label="Email atau No. WhatsApp"
                  value={identifier}
                  onChangeText={setIdentifier}
                  keyboardType="email-address"
                />
                <View style={fp.methodRow}>
                  {(["email", "phone"] as const).map((m) => (
                    <TouchableOpacity
                      key={m}
                      style={[fp.methodBtn, method === m && fp.methodActive]}
                      onPress={() => setMethod(m)}
                    >
                      <Text style={[fp.methodText, method === m && fp.methodTextActive]}>
                        {m === "email" ? "📧  Email" : "💬  WhatsApp"}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                <TouchableOpacity
                  style={[fp.submitBtn, (!identifier.trim() || loading) && fp.submitDisabled]}
                  onPress={handleSendOTP}
                  disabled={!identifier.trim() || loading}
                >
                  {loading ? <ActivityIndicator color="#fff" /> : <Text style={fp.submitText}>Kirim Kode OTP</Text>}
                </TouchableOpacity>
              </View>
            )}

            {step === "otp" && (
              <View style={{ gap: 12 }}>
                <Text style={fp.sub}>
                  Masukkan kode 6 digit yang dikirim ke{" "}
                  <Text style={{ fontWeight: "700", color: "#0f172a" }}>{identifier}</Text>
                </Text>
                <TextInput
                  style={fp.otpInput}
                  placeholder="0  0  0  0  0  0"
                  placeholderTextColor="#cbd5e1"
                  keyboardType="number-pad"
                  maxLength={6}
                  textAlign="center"
                  autoFocus
                  value={otp}
                  onChangeText={(v) => setOtp(v.replace(/\D/g, ""))}
                />
                <TouchableOpacity
                  style={[fp.submitBtn, (otp.length < 6 || loading) && fp.submitDisabled]}
                  onPress={handleVerifyOTP}
                  disabled={otp.length < 6 || loading}
                >
                  {loading ? <ActivityIndicator color="#fff" /> : <Text style={fp.submitText}>Verifikasi Kode</Text>}
                </TouchableOpacity>
              </View>
            )}

            {step === "reset" && (
              <View style={{ gap: 12 }}>
                <Text style={fp.sub}>Buat kata sandi baru yang kuat dan mudah diingat.</Text>
                <FloatingInput
                  label="Kata Sandi Baru (min. 8 karakter)"
                  value={newPw}
                  onChangeText={setNewPw}
                  secureTextEntry={!showPw}
                  rightElement={
                    <TouchableOpacity onPress={() => setShowPw((v) => !v)}>
                      <Text style={{ fontSize: 16 }}>{showPw ? "🙈" : "👁️"}</Text>
                    </TouchableOpacity>
                  }
                />
                <FloatingInput
                  label="Konfirmasi Kata Sandi Baru"
                  value={confirmPw}
                  onChangeText={setConfirmPw}
                  secureTextEntry={!showPw}
                />
                <TouchableOpacity
                  style={[fp.submitBtn, (newPw.length < 8 || loading) && fp.submitDisabled]}
                  onPress={handleReset}
                  disabled={newPw.length < 8 || loading}
                >
                  {loading ? <ActivityIndicator color="#fff" /> : <Text style={fp.submitText}>Perbarui Kata Sandi</Text>}
                </TouchableOpacity>
              </View>
            )}

            {step === "success" && (
              <View style={{ alignItems: "center", paddingVertical: 32 }}>
                <Text style={{ fontSize: 64, marginBottom: 16 }}>✅</Text>
                <Text style={[fp.title, { textAlign: "center", marginBottom: 8 }]}>
                  Kata Sandi Diperbarui!
                </Text>
                <Text style={[fp.sub, { textAlign: "center" }]}>
                  Silakan login dengan kata sandi baru Anda.
                </Text>
              </View>
            )}
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

// ─── MAIN LOGIN SCREEN ────────────────────────────────────────────────────────
export default function LoginScreen() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword]     = useState("");
  const [showPw, setShowPw]         = useState(false);
  const [loading, setLoading]       = useState(false);
  const [showForgot, setShowForgot] = useState(false);

  const saveAndRedirect = async (token: string, user: any) => {
    await AsyncStorage.setItem("token", token);
    await AsyncStorage.setItem("user", JSON.stringify(user));
    router.replace(getRedirectPath(user) as any);
  };

  const handleLogin = async () => {
    if (!identifier.trim() || !password) {
      Alert.alert("Error", "Email/No. HP dan kata sandi wajib diisi.");
      return;
    }
    setLoading(true);
    try {
      const cleanId = normalizeIdentifier(identifier);
      const data = await post("/login", { identifier: cleanId, password });
      await saveAndRedirect(data.token, data.user);
    } catch (err: any) {
      if (err.response?.data?.notVerified) {
        Alert.alert(
          "Akun Belum Diverifikasi",
          "Silakan verifikasi akun Anda terlebih dahulu.",
          [
            { text: "Batal", style: "cancel" },
            { text: "Verifikasi", onPress: () => router.push("/(auth)/register") },
          ]
        );
        return;
      }
      Alert.alert("Login Gagal", err.response?.data?.message || "Cek kembali data Anda.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={s.container}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ── Hero Section ── */}
          <View style={s.hero}>
            <Text style={s.appName}>SWASI</Text>
            <Text style={s.heroTagline}>
              Satu pintu untuk aspirasi dan pengaduan warga Desa Sidamukti.
            </Text>
            <View style={s.features}>
              {[
                { icon: "💬", title: "Lapor Mudah", desc: "Kirim laporan dalam hitungan detik" },
                { icon: "🛡️", title: "Privasi Terjaga", desc: "Data pelapor aman & terlindungi" },
                { icon: "⏱️", title: "Pantau Real-time", desc: "Notifikasi progres laporan Anda" },
              ].map((f) => (
                <View key={f.title} style={s.featureItem}>
                  <View style={s.featureIconBox}>
                    <Text style={{ fontSize: 18 }}>{f.icon}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.featureTitle}>{f.title}</Text>
                    <Text style={s.featureDesc}>{f.desc}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* ── Login Card ── */}
          <View style={s.card}>
            <Text style={s.cardTitle}>Selamat Datang</Text>
            <Text style={s.cardSub}>Masuk menggunakan email atau nomor WhatsApp terdaftar.</Text>

            <View style={{ gap: 12, marginBottom: 4 }}>
              <FloatingInput
                label="Email atau No. WhatsApp"
                value={identifier}
                onChangeText={setIdentifier}
                keyboardType="email-address"
                returnKeyType="next"
              />
              <FloatingInput
                label="Kata Sandi"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPw}
                returnKeyType="done"
                onSubmitEditing={handleLogin}
                rightElement={
                  <TouchableOpacity onPress={() => setShowPw((v) => !v)}>
                    <Text style={{ fontSize: 16 }}>{showPw ? "🙈" : "👁️"}</Text>
                  </TouchableOpacity>
                }
              />
            </View>

            <TouchableOpacity style={s.forgotBtn} onPress={() => setShowForgot(true)}>
              <Text style={s.forgotText}>Lupa kata sandi?</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[s.loginBtn, loading && { opacity: 0.7 }]}
              onPress={handleLogin}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={s.loginBtnText}>Masuk</Text>
              )}
            </TouchableOpacity>

            <View style={s.footer}>
              <Text style={s.footerText}>Belum punya akun? </Text>
              <TouchableOpacity onPress={() => router.push("/(auth)/register")}>
                <Text style={s.footerLink}>Daftar Sekarang</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <ForgotPasswordModal visible={showForgot} onClose={() => setShowForgot(false)} />
    </>
  );
}

// ─── FORGOT PASSWORD STYLES ───────────────────────────────────────────────────
const fp = StyleSheet.create({
  overlay: {
    flex: 1, backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  card: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 32, borderTopRightRadius: 32,
    paddingHorizontal: 24, paddingBottom: 48, paddingTop: 12,
  },
  handle: {
    width: 40, height: 4, backgroundColor: "#e2e8f0",
    borderRadius: 2, alignSelf: "center", marginBottom: 20,
  },
  header: {
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "center", marginBottom: 16,
  },
  title: { fontSize: 20, fontWeight: "800", color: "#0f172a" },
  closeBtn: { fontSize: 18, color: "#94a3b8", fontWeight: "600", padding: 4 },
  sub: { fontSize: 14, color: "#64748b", lineHeight: 20, marginBottom: 4 },
  otpInput: {
    paddingVertical: 18, backgroundColor: "#f1f5f9",
    borderRadius: 14, fontSize: 26, color: "#1e293b",
    borderWidth: 1.5, borderColor: "#e2e8f0",
    letterSpacing: 12, fontWeight: "700",
  },
  methodRow: { flexDirection: "row", gap: 12 },
  methodBtn: {
    flex: 1, paddingVertical: 14, borderRadius: 14,
    borderWidth: 1.5, borderColor: "#e2e8f0",
    backgroundColor: "#f8fafc", alignItems: "center",
  },
  methodActive: { borderColor: "#2563eb", backgroundColor: "#eff6ff" },
  methodText: { fontSize: 14, fontWeight: "700", color: "#94a3b8" },
  methodTextActive: { color: "#2563eb" },
  submitBtn: {
    backgroundColor: "#1d4ed8", paddingVertical: 16,
    borderRadius: 14, alignItems: "center", marginTop: 8,
  },
  submitDisabled: { backgroundColor: "#cbd5e1" },
  submitText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});

// ─── LOGIN STYLES ─────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  container: {
    flexGrow: 1, backgroundColor: "#f0f4ff",
    padding: 24, paddingTop: 64, paddingBottom: 40,
  },
  hero: { marginBottom: 28 },
  appName: {
    fontSize: 32, fontWeight: "800", color: "#1d4ed8",
    fontStyle: "italic", letterSpacing: -0.5, marginBottom: 6,
  },
  heroTagline: { fontSize: 14, color: "#64748b", lineHeight: 21, marginBottom: 24 },
  features: { gap: 14 },
  featureItem: { flexDirection: "row", alignItems: "center", gap: 14 },
  featureIconBox: {
    width: 44, height: 44, borderRadius: 14,
    backgroundColor: "#dbeafe", alignItems: "center", justifyContent: "center",
  },
  featureTitle: { fontSize: 14, fontWeight: "700", color: "#1e293b", marginBottom: 2 },
  featureDesc: { fontSize: 13, color: "#64748b" },
  card: {
    backgroundColor: "#fff", borderRadius: 24, padding: 24,
    shadowColor: "#1d4ed8", shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08, shadowRadius: 24, elevation: 4,
  },
  cardTitle: { fontSize: 22, fontWeight: "800", color: "#0f172a", marginBottom: 4 },
  cardSub: { fontSize: 14, color: "#64748b", lineHeight: 20, marginBottom: 16 },
  forgotBtn: { alignSelf: "flex-end", marginBottom: 16, marginTop: 4 },
  forgotText: { color: "#2563eb", fontSize: 13, fontWeight: "600" },
  loginBtn: {
    backgroundColor: "#1d4ed8", paddingVertical: 16,
    borderRadius: 14, alignItems: "center", justifyContent: "center",
  },
  loginBtnText: { color: "#fff", fontSize: 16, fontWeight: "700", letterSpacing: 0.2 },
  footer: { flexDirection: "row", justifyContent: "center", marginTop: 20 },
  footerText: { color: "#64748b", fontSize: 14 },
  footerLink: { color: "#2563eb", fontSize: 14, fontWeight: "700" },
});