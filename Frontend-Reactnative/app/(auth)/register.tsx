import React, { useState, useEffect, useRef } from "react";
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
  Animated,
  Dimensions,
} from "react-native";
import { useRouter } from "expo-router";
import axios from "axios";

// ─── API URL ──────────────────────────────────────────────────────────────────
const getApiUrl = () => {
  if (Platform.OS === "android") return "http://172.20.10.2:5000/api/auth";
  return "http://172.20.10.2:5000/api/auth";
};
const API_URL = getApiUrl();

// ─── HELPERS ──────────────────────────────────────────────────────────────────
/**
 * Normalisasi identifier — sinkron dengan normalizeIdentifier() di backend.
 * Email → lowercase, phone → format 628...
 */
const normalizeIdentifier = (raw: string): string => {
  const trimmed = raw.trim();
  if (trimmed.includes("@")) return trimmed.toLowerCase();

  let phone = trimmed.replace(/\D/g, "");
  if (phone.startsWith("0")) phone = "62" + phone.slice(1);
  else if (phone.startsWith("8")) phone = "62" + phone;
  return phone;
};

const isEmail = (val: string) => val.trim().includes("@");

// ─── FLOATING LABEL INPUT ─────────────────────────────────────────────────────
function FloatingInput({
  label,
  value,
  onChangeText,
  secureTextEntry = false,
  keyboardType = "default" as any,
  autoCapitalize = "none" as any,
  rightElement,
  error,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  secureTextEntry?: boolean;
  keyboardType?: any;
  autoCapitalize?: any;
  rightElement?: React.ReactNode;
  error?: string;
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

  const labelTop = anim.interpolate({ inputRange: [0, 1], outputRange: [18, 6] });
  const labelSize = anim.interpolate({ inputRange: [0, 1], outputRange: [15, 11] });
  const labelColor = anim.interpolate({
    inputRange: [0, 1],
    outputRange: ["#94a3b8", error ? "#ef4444" : focused ? "#2563eb" : "#64748b"],
  });

  return (
    <View style={{ marginBottom: 4 }}>
      <View
        style={[
          fi.wrapper,
          focused && fi.focused,
          error ? fi.errored : null,
        ]}
      >
        <Animated.Text
          style={[fi.label, { top: labelTop, fontSize: labelSize, color: labelColor }]}
        >
          {label}
        </Animated.Text>
        <TextInput
          style={fi.input}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          selectionColor="#2563eb"
        />
        {rightElement && (
          <View style={fi.right}>{rightElement}</View>
        )}
      </View>
      {error ? <Text style={fi.errorText}>{error}</Text> : null}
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
  errored: { borderColor: "#ef4444" },
  label: {
    position: "absolute",
    left: 16,
    fontWeight: "500",
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: "#1e293b",
    padding: 0,
    height: 24,
  },
  right: { marginLeft: 8, justifyContent: "center" },
  errorText: { color: "#ef4444", fontSize: 12, marginTop: 4, marginLeft: 4 },
});

// ─── OTP DOTS ─────────────────────────────────────────────────────────────────
function OtpDisplay({ value }: { value: string }) {
  return (
    <View style={otp.row}>
      {Array.from({ length: 6 }).map((_, i) => (
        <View key={i} style={[otp.box, value[i] ? otp.boxFilled : null]}>
          <Text style={otp.digit}>{value[i] || ""}</Text>
        </View>
      ))}
    </View>
  );
}

const otp = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 10,
    justifyContent: "center",
    marginVertical: 24,
  },
  box: {
    width: 46,
    height: 56,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#e2e8f0",
    backgroundColor: "#f8fafc",
    alignItems: "center",
    justifyContent: "center",
  },
  boxFilled: {
    borderColor: "#2563eb",
    backgroundColor: "#eff6ff",
  },
  digit: { fontSize: 22, fontWeight: "700", color: "#1e293b" },
});

// ─── STEP INDICATOR ───────────────────────────────────────────────────────────
function StepBar({ step }: { step: 1 | 2 }) {
  return (
    <View style={sb.row}>
      {[1, 2].map((s) => (
        <View key={s} style={sb.item}>
          <View style={[sb.circle, step >= s ? sb.circleActive : null]}>
            <Text style={[sb.num, step >= s ? sb.numActive : null]}>{s}</Text>
          </View>
          <Text style={[sb.label, step >= s ? sb.labelActive : null]}>
            {s === 1 ? "Data Diri" : "Verifikasi"}
          </Text>
        </View>
      ))}
      <View style={sb.line} />
    </View>
  );
}

const sb = StyleSheet.create({
  row: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 48,
    marginBottom: 32,
    position: "relative",
  },
  line: {
    position: "absolute",
    top: 14,
    left: "30%",
    right: "30%",
    height: 1.5,
    backgroundColor: "#e2e8f0",
    zIndex: 0,
  },
  item: { alignItems: "center", gap: 6, zIndex: 1 },
  circle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
  },
  circleActive: { backgroundColor: "#2563eb" },
  num: { fontSize: 13, fontWeight: "700", color: "#94a3b8" },
  numActive: { color: "#fff" },
  label: { fontSize: 11, color: "#94a3b8", fontWeight: "600" },
  labelActive: { color: "#2563eb" },
});

// ─── MAIN SCREEN ──────────────────────────────────────────────────────────────
export default function RegisterScreen() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [otp_, setOtp] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [sendMethod, setSendMethod] = useState<"email" | "phone">("email");
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ name: "", nomor_rumah: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  // ✅ FIX: Simpan cleanId ke ref agar handleVerifyOtp & handleResend
  // selalu baca nilai terbaru tanpa bergantung pada React state batching.
  const cleanIdRef = useRef<string>("");
  const sendMethodRef = useRef<"email" | "phone">("email");

  useEffect(() => {
    if (resendTimer > 0) {
      const t = setTimeout(() => setResendTimer((v) => v - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [resendTimer]);

  const setF = (key: keyof typeof formData) => (val: string) =>
    setFormData((f) => ({ ...f, [key]: val }));

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!formData.name.trim()) e.name = "Nama wajib diisi";
    if (!identifier.trim()) e.identifier = "Email atau No. WhatsApp wajib diisi";
    if (!formData.nomor_rumah.trim()) e.nomor_rumah = "Nomor rumah wajib diisi";
    if (!formData.password) e.password = "Kata sandi wajib diisi";
    else if (formData.password.length < 6) e.password = "Minimal 6 karakter";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const transitionStep = (toStep: 1 | 2) => {
    Animated.sequence([
      Animated.timing(fadeAnim, { toValue: 0, duration: 150, useNativeDriver: true }),
    ]).start(() => {
      setStep(toStep);
      Animated.timing(fadeAnim, { toValue: 1, duration: 200, useNativeDriver: true }).start();
    });
  };

  // ─── STEP 1: REGISTER ──────────────────────────────────────────────────────
  const handleRegister = async () => {
    if (!validate()) return;

    setLoading(true);

    const currentMethod: "email" | "phone" = isEmail(identifier) ? "email" : "phone";
    const cleanId = normalizeIdentifier(identifier);
    setSendMethod(currentMethod);

    // Validasi panjang phone
    if (currentMethod === "phone" && (cleanId.length < 10 || cleanId.length > 15)) {
      setErrors((e) => ({ ...e, identifier: "Nomor WhatsApp tidak valid" }));
      setLoading(false);
      return;
    }

    // Payload: hanya kirim field yang relevan (email ATAU phone, tidak keduanya)
    const payload: Record<string, string> = {
      name: formData.name.trim(),
      password: formData.password,
      method: currentMethod,
    };
    if (currentMethod === "email") payload.email = cleanId;
    else payload.phone = cleanId;

    // Debug log — hapus setelah production
    console.log("[REGISTER] Payload:", JSON.stringify(payload));
    console.log("[REGISTER] URL:", `${API_URL}/register`);

    try {
      const res = await axios.post(`${API_URL}/register`, payload);
      console.log("[REGISTER] Sukses:", res.data);

      // ✅ Tulis ke ref DULU sebelum setState
      cleanIdRef.current = cleanId;
      sendMethodRef.current = currentMethod;
      setIdentifier(cleanId);
      setSendMethod(currentMethod);
      setOtp("");
      transitionStep(2);
      setResendTimer(60);
    } catch (err: any) {
      const serverMsg = err.response?.data?.message;
      const status    = err.response?.status;
      console.error("[REGISTER] Error", status, err.response?.data);

      let userMsg = serverMsg || "Tidak bisa terhubung ke server.";
      if (status === 400 && serverMsg?.includes("sudah aktif")) {
        userMsg = "Akun ini sudah terdaftar dan aktif. Silakan langsung login.";
      } else if (status === 400 && serverMsg?.includes("tidak lengkap")) {
        userMsg = `Data tidak lengkap diterima server.\n\nPayload terkirim:\n${JSON.stringify(payload)}`;
      } else if (!err.response) {
        userMsg = `Tidak bisa terhubung ke server.\nURL: ${API_URL}/register\n\nPastikan backend berjalan di port 5000.`;
      }
      Alert.alert("Pendaftaran Gagal", userMsg);
    } finally {
      setLoading(false);
    }
  };

  // ─── STEP 2: VERIFY OTP ────────────────────────────────────────────────────
  const handleVerifyOtp = async () => {
    if (otp_.length < 6) return;

    // ✅ Ref sebagai primary source, state sebagai fallback
    const id = cleanIdRef.current || identifier;

    const body = {
      identifier: id,
      otp: otp_,
      name: formData.name.trim(),
      password: formData.password,
      nomor_rumah: formData.nomor_rumah.trim(),
    };

    // Debug — cek semua field sebelum kirim
    console.log("[VERIFY-OTP] Body yang dikirim:", JSON.stringify(body));
    console.log("[VERIFY-OTP] cleanIdRef:", cleanIdRef.current);
    console.log("[VERIFY-OTP] identifier state:", identifier);

    // Guard: jika identifier kosong, jangan kirim — pasti 400
    if (!id) {
      Alert.alert(
        "Kesalahan",
        "Identifier kosong. Silakan kembali ke langkah 1 dan ulangi pendaftaran."
      );
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${API_URL}/verify-otp`, body);
      Alert.alert("Berhasil! 🎉", "Akun berhasil diverifikasi! Silakan login.", [
        { text: "OK", onPress: () => router.replace("/(auth)/login") },
      ]);
    } catch (err: any) {
      const serverMsg = err.response?.data?.message;
      const status    = err.response?.status;
      console.error("[VERIFY-OTP] Error", status, err.response?.data);
      console.error("[VERIFY-OTP] Body yang ditolak:", JSON.stringify(body));

      let userMsg = serverMsg || "Kode OTP salah atau kadaluarsa.";
      if (status === 400 && serverMsg?.includes("tidak lengkap")) {
        userMsg = `Server menolak: data tidak lengkap.

Field terkirim:
- identifier: "${id}"
- otp: "${otp_}"
- name: "${formData.name.trim()}"
- password: ${formData.password ? "(ada)" : "(KOSONG)"}
- nomor_rumah: "${formData.nomor_rumah.trim()}"`;
      }
      Alert.alert("Verifikasi Gagal", userMsg);
    } finally {
      setLoading(false);
    }
  };

  // ─── RESEND OTP ────────────────────────────────────────────────────────────
  const handleResend = async () => {
    if (resendTimer > 0 || loading) return;
    const id = cleanIdRef.current || identifier;
    const method = sendMethodRef.current || sendMethod;
    setLoading(true);
    try {
      await axios.post(`${API_URL}/resend-otp`, {
        identifier: id,
        method: method,
      });
      Alert.alert("Terkirim!", "Kode OTP baru telah dikirim.");
      setResendTimer(60);
    } catch (err: any) {
      Alert.alert("Gagal", err.response?.data?.message || "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={s.container}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={s.header}>
        <Text style={s.appName}>SWASI</Text>
        <Text style={s.tagline}>Daftar sebagai warga Desa Sidamukti</Text>
      </View>

      <StepBar step={step} />

      <Animated.View style={[s.card, { opacity: fadeAnim }]}>
        {step === 1 ? (
          <>
            <Text style={s.cardTitle}>Buat Akun Baru</Text>
            <Text style={s.cardSubtitle}>Lengkapi data diri Anda untuk mulai melapor.</Text>

            <View style={{ gap: 12, marginTop: 8 }}>
              <FloatingInput
                label="Nama Lengkap"
                value={formData.name}
                onChangeText={setF("name")}
                autoCapitalize="words"
                error={errors.name}
              />
              <FloatingInput
                label="Email atau No. WhatsApp"
                value={identifier}
                onChangeText={setIdentifier}
                keyboardType="email-address"
                error={errors.identifier}
              />
              <FloatingInput
                label="Nomor Rumah (Blok A No. 10)"
                value={formData.nomor_rumah}
                onChangeText={setF("nomor_rumah")}
                autoCapitalize="characters"
                error={errors.nomor_rumah}
              />
              <FloatingInput
                label="Kata Sandi (min. 6 karakter)"
                value={formData.password}
                onChangeText={setF("password")}
                secureTextEntry={!showPassword}
                error={errors.password}
                rightElement={
                  <TouchableOpacity onPress={() => setShowPassword((v) => !v)}>
                    <Text style={s.eyeIcon}>{showPassword ? "🙈" : "👁️"}</Text>
                  </TouchableOpacity>
                }
              />
            </View>

            <TouchableOpacity
              style={[s.btn, loading && s.btnLoading]}
              onPress={handleRegister}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={s.btnText}>Daftar Sekarang →</Text>
              )}
            </TouchableOpacity>

            <View style={s.terms}>
              <Text style={s.termsText}>
                Dengan mendaftar, Anda menyetujui{" "}
                <Text style={s.termsLink}>Syarat & Ketentuan</Text> penggunaan layanan LaporWarga.
              </Text>
            </View>
          </>
        ) : (
          <>
            <View style={s.otpIcon}>
              <Text style={{ fontSize: 32 }}>
                {sendMethod === "email" ? "📧" : "💬"}
              </Text>
            </View>
            <Text style={s.cardTitle}>Verifikasi Akun</Text>
            <Text style={s.cardSubtitle}>
              Kode 6 digit telah dikirim ke{"\n"}
              <Text style={s.identifierBold}>{identifier}</Text>
            </Text>

            {/* Invisible OTP input + visual display */}
            <View>
              <OtpDisplay value={otp_} />
              <TextInput
                style={s.hiddenInput}
                value={otp_}
                onChangeText={(v) => setOtp(v.replace(/\D/g, "").slice(0, 6))}
                keyboardType="number-pad"
                maxLength={6}
                autoFocus
                caretHidden
                selectionColor="transparent"
              />
            </View>

            <TouchableOpacity
              style={[s.btn, (otp_.length < 6 || loading) && s.btnDisabled]}
              onPress={handleVerifyOtp}
              disabled={otp_.length < 6 || loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={s.btnText}>Konfirmasi Verifikasi ✓</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={s.resendBtn}
              onPress={handleResend}
              disabled={resendTimer > 0 || loading}
            >
              <Text style={[s.resendText, resendTimer > 0 && s.resendDisabled]}>
                {resendTimer > 0
                  ? `Kirim ulang dalam ${resendTimer}s`
                  : "Tidak menerima kode? Kirim Ulang"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={s.changeBtn}
              onPress={() => {
                setOtp("");
                cleanIdRef.current = "";
                sendMethodRef.current = "email";
                transitionStep(1);
              }}
            >
              <Text style={s.changeText}>← Ganti Alamat Email / No. HP</Text>
            </TouchableOpacity>
          </>
        )}
      </Animated.View>

      <View style={s.footer}>
        <Text style={s.footerText}>Sudah punya akun? </Text>
        <TouchableOpacity onPress={() => router.push("/(auth)/login")}>
          <Text style={s.footerLink}>Masuk</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

// ─── STYLES ───────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#f0f4ff",
    padding: 24,
    paddingTop: 64,
    paddingBottom: 40,
  },
  header: { marginBottom: 32, alignItems: "center" },
  appName: {
    fontSize: 30,
    fontWeight: "800",
    color: "#1d4ed8",
    letterSpacing: -0.5,
    fontStyle: "italic",
    marginBottom: 4,
  },
  tagline: { fontSize: 13, color: "#64748b", fontWeight: "500" },

  card: {
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 24,
    shadowColor: "#1d4ed8",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 4,
  },
  cardTitle: { fontSize: 22, fontWeight: "800", color: "#0f172a", marginBottom: 4 },
  cardSubtitle: { fontSize: 14, color: "#64748b", lineHeight: 20, marginBottom: 8 },

  btn: {
    backgroundColor: "#1d4ed8",
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
  },
  btnLoading: { opacity: 0.7 },
  btnDisabled: { backgroundColor: "#cbd5e1" },
  btnText: { color: "#fff", fontSize: 16, fontWeight: "700", letterSpacing: 0.2 },

  eyeIcon: { fontSize: 16 },

  terms: { marginTop: 16 },
  termsText: { fontSize: 12, color: "#94a3b8", textAlign: "center", lineHeight: 18 },
  termsLink: { color: "#2563eb", fontWeight: "600" },

  otpIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: "#eff6ff",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  identifierBold: { fontWeight: "700", color: "#1e293b" },

  hiddenInput: {
    position: "absolute",
    opacity: 0,
    width: "100%",
    height: "100%",
  },

  resendBtn: { alignItems: "center", marginTop: 20 },
  resendText: { color: "#2563eb", fontSize: 14, fontWeight: "600" },
  resendDisabled: { color: "#94a3b8" },

  changeBtn: { alignItems: "center", marginTop: 12, paddingVertical: 4 },
  changeText: { color: "#64748b", fontSize: 13, fontWeight: "500" },

  footer: { flexDirection: "row", justifyContent: "center", marginTop: 28 },
  footerText: { color: "#64748b", fontSize: 14 },
  footerLink: { color: "#2563eb", fontSize: 14, fontWeight: "700" },
});