import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import ModalWrapper from "./ModalWrapper";
import FieldInput from "./FieldInput";
import OTPInput from "./OTPInput";
import PrimaryButton from "./PrimaryButton";
import StatusBanner from "./StatusBanner";
import { apiFetch, useAsyncAction, C } from "./config";

const TITLES = {
  main:          "Informasi Hubungan",
  "add-email":   "Tambah Email",
  "add-phone":   "Tambah Nomor HP",
  "verify-email":"Verifikasi Email",
  "verify-phone":"Verifikasi Nomor HP",
};

export default function AccountModal({ visible, onClose, user, token, onUpdated }) {
  const [view, setView] = useState("main");
  const [input, setInput] = useState("");
  const [otp, setOtp] = useState("");
  const { loading, error, success, run } = useAsyncAction();

  const reset = () => { setInput(""); setOtp(""); };
  const goTo  = (v) => { reset(); setView(v); };

  const handleRequest = (type) =>
    run(async () => {
      const isEmail = type === "email";
      await apiFetch("post", `/api/profile/request-add-${type}`, isEmail ? { new_email: input } : { new_phone: input }, token);
      setView(`verify-${type}`);
    });

  const handleVerify = (type) =>
    run(async () => {
      const isEmail = type === "email";
      const { data } = await apiFetch("post", `/api/profile/verify-add-${type}`, { [isEmail ? "new_email" : "new_phone"]: input, otp }, token);
      onUpdated(isEmail ? { email: data.email } : { phone: data.phone });
      return isEmail ? "Email berhasil ditambahkan!" : "Nomor HP berhasil ditambahkan!";
    });

  return (
    <ModalWrapper visible={visible} onClose={onClose} title={TITLES[view]}>
      <View style={styles.body}>
        {view !== "main" && (
          <TouchableOpacity onPress={() => goTo("main")} style={styles.back}>
            <Text style={styles.backText}>← Kembali</Text>
          </TouchableOpacity>
        )}
        <StatusBanner error={error} success={success} />

        {view === "main" && (
          <View style={{ gap: 12 }}>
            {[
              { key: "email", label: "Alamat Email",   icon: "✉️", addView: "add-email", value: user?.email },
              { key: "phone", label: "Nomor Telepon",  icon: "📱", addView: "add-phone", value: user?.phone },
            ].map(({ key, label, icon, addView, value }) => (
              <View key={key} style={styles.contactRow}>
                <View style={styles.contactLeft}>
                  <Text style={styles.contactIcon}>{icon}</Text>
                  <View>
                    <Text style={styles.contactLabel}>{label}</Text>
                    <Text style={styles.contactValue}>
                      {value ?? <Text style={styles.contactEmpty}>Belum diatur</Text>}
                    </Text>
                  </View>
                </View>
                {value ? (
                  <View style={styles.activeBadge}><Text style={styles.activeBadgeText}>✓ Aktif</Text></View>
                ) : (
                  <TouchableOpacity onPress={() => goTo(addView)} style={styles.addBtn}>
                    <Text style={styles.addBtnText}>Tambah</Text>
                  </TouchableOpacity>
                )}
              </View>
            ))}
            <View style={styles.infoBubble}>
              <Text style={styles.infoBubbleText}>
                {user?.is_google_user ? "🔗 Akun terhubung dengan Google Auth" : "📱 Metode masuk: Email / Nomor HP"}
              </Text>
            </View>
          </View>
        )}

        {(view === "add-email" || view === "add-phone") && (() => {
          const isEmail = view === "add-email";
          return (
            <>
              <Text style={styles.sub}>
                {isEmail ? "Kode OTP akan dikirim ke alamat email baru Anda." : "Kode OTP akan dikirim via WhatsApp ke nomor aktif Anda."}
              </Text>
              <FieldInput
                label={isEmail ? "Alamat email baru" : "Nomor HP (WhatsApp)"}
                value={input}
                onChangeText={setInput}
                placeholder={isEmail ? "contoh@email.com" : "08xxxxxxxxxx"}
                keyboardType={isEmail ? "email-address" : "phone-pad"}
              />
              <PrimaryButton loading={loading} onPress={() => handleRequest(isEmail ? "email" : "phone")}>
                {isEmail ? "✉️  Kirim OTP" : "📱  Kirim OTP"}
              </PrimaryButton>
            </>
          );
        })()}

        {(view === "verify-email" || view === "verify-phone") && (() => {
          const isEmail = view === "verify-email";
          return (
            <>
              <Text style={styles.sub}>
                OTP telah dikirim ke <Text style={{ fontWeight: "700", color: C.slate800 }}>{input}</Text>.
              </Text>
              <OTPInput value={otp} onChangeText={setOtp} />
              <PrimaryButton loading={loading} onPress={() => handleVerify(isEmail ? "email" : "phone")}>
                ✓  Verifikasi & Simpan
              </PrimaryButton>
            </>
          );
        })()}
      </View>
    </ModalWrapper>
  );
}

const styles = StyleSheet.create({
  body:             { paddingHorizontal: 20, paddingTop: 16 },
  back:             { marginBottom: 12 },
  backText:         { fontSize: 14, color: C.blue600, fontWeight: "700" },
  sub:              { fontSize: 13, color: C.slate500, marginBottom: 14, lineHeight: 20 },
  contactRow:       { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: C.slate50, borderWidth: 1, borderColor: C.slate100, borderRadius: 14, padding: 14 },
  contactLeft:      { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  contactIcon:      { fontSize: 22 },
  contactLabel:     { fontSize: 10, fontWeight: "700", color: C.slate400, textTransform: "uppercase", letterSpacing: 0.8 },
  contactValue:     { fontSize: 13, fontWeight: "600", color: C.slate800, marginTop: 2 },
  contactEmpty:     { color: C.slate400, fontStyle: "italic", fontWeight: "400" },
  activeBadge:      { backgroundColor: C.emBg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  activeBadgeText:  { fontSize: 11, color: C.emerald, fontWeight: "700" },
  addBtn:           { backgroundColor: C.white, borderWidth: 1, borderColor: C.slate200, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  addBtnText:       { fontSize: 12, fontWeight: "700", color: C.blue600 },
  infoBubble:       { backgroundColor: C.blue50, borderWidth: 1, borderColor: "#bfdbfe", borderRadius: 12, padding: 12 },
  infoBubbleText:   { fontSize: 12, color: "#1d4ed8", fontWeight: "600", lineHeight: 18 },
});