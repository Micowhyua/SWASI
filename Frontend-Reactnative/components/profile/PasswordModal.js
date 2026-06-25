import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import ModalWrapper from "./ModalWrapper";
import FieldInput from "./FieldInput";
import OTPInput from "./OTPInput";
import PrimaryButton from "./PrimaryButton";
import StatusBanner from "./StatusBanner";
import { apiFetch, useAsyncAction, C } from "./config";

export default function PasswordModal({ visible, onClose, user, token }) {
  const [otpStep, setOtpStep] = useState(false);
  const [fields, setFields] = useState({ oldPw: "", newPw: "", confirmPw: "", otp: "" });
  const { loading, error, success, run, setError } = useAsyncAction();

  const set = (k) => (v) => setFields((f) => ({ ...f, [k]: v }));

  const requestOTP = () =>
    run(async () => {
      await apiFetch("post", "/api/profile/request-change-password-otp", {}, token);
      setOtpStep(true);
    });

  const submit = () => {
    if (fields.newPw.length < 6) { setError("Password baru minimal 6 karakter."); return; }
    if (fields.newPw !== fields.confirmPw) { setError("Konfirmasi password tidak cocok."); return; }
    run(async () => {
      await apiFetch("post", "/api/profile/change-password", { old_password: fields.oldPw, new_password: fields.newPw, otp: fields.otp }, token);
      setTimeout(() => { onClose(); setOtpStep(false); }, 1200);
      return "Password berhasil diperbarui!";
    });
  };

  return (
    <ModalWrapper visible={visible} onClose={onClose} title="Keamanan Akses">
      <View style={styles.body}>
        {otpStep && (
          <TouchableOpacity onPress={() => setOtpStep(false)} style={styles.back}>
            <Text style={styles.backText}>← Kembali</Text>
          </TouchableOpacity>
        )}
        <StatusBanner error={error} success={success} />

        {!otpStep && (
          <>
            {user?.is_google_user ? (
              <View style={styles.infoBubble}>
                <Text style={styles.infoBubbleText}>
                  Akun Google tidak memiliki password bawaan. OTP keamanan akan dikirim ke{" "}
                  <Text style={{ fontWeight: "700" }}>{user?.email}</Text>.
                </Text>
              </View>
            ) : (
              <FieldInput label="Password Lama" value={fields.oldPw} onChangeText={set("oldPw")} placeholder="Masukkan password lama" secureTextEntry />
            )}
            <FieldInput label="Password Baru"             value={fields.newPw}     onChangeText={set("newPw")}     placeholder="Minimal 6 karakter"    secureTextEntry />
            <FieldInput label="Konfirmasi Password Baru"  value={fields.confirmPw} onChangeText={set("confirmPw")} placeholder="Ulangi password baru"   secureTextEntry />
            <PrimaryButton loading={loading} onPress={user?.is_google_user ? requestOTP : submit}>
              {user?.is_google_user ? "✉️  Kirim Kunci OTP ke Email" : "🔒  Perbarui Akses Sandi"}
            </PrimaryButton>
          </>
        )}

        {otpStep && (
          <>
            <Text style={styles.sub}>
              OTP aman dikirim ke <Text style={{ fontWeight: "700", color: C.slate800 }}>{user?.email}</Text>.
            </Text>
            <OTPInput value={fields.otp} onChangeText={set("otp")} />
            <PrimaryButton loading={loading} onPress={submit}>✓  Verifikasi & Simpan</PrimaryButton>
          </>
        )}
      </View>
    </ModalWrapper>
  );
}

const styles = StyleSheet.create({
  body:           { paddingHorizontal: 20, paddingTop: 16 },
  back:           { marginBottom: 12 },
  backText:       { fontSize: 14, color: "#2563eb", fontWeight: "700" },
  sub:            { fontSize: 13, color: C.slate500, marginBottom: 14, lineHeight: 20 },
  infoBubble:     { backgroundColor: C.blue50, borderWidth: 1, borderColor: "#bfdbfe", borderRadius: 12, padding: 12, marginBottom: 14 },
  infoBubbleText: { fontSize: 12, color: "#1d4ed8", fontWeight: "600", lineHeight: 18 },
});