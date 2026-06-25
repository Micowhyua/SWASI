// ─── components/create/SubmitSection.jsx ─────────────────────────────────────
import React from "react";
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet } from "react-native";
import { Send, ShieldCheck, Zap } from "lucide-react-native";

const BADGES = [
  { icon: ShieldCheck, label: "Data Aman",    sub: "Enkripsi end-to-end", color: "#22c55e", bg: "#dcfce7" },
  { icon: Zap,         label: "Respon Cepat", sub: "AI prioritas aktif",  color: "#f59e0b", bg: "#fef3c7" },
];

export default function SubmitSection({ loading, onSubmit }) {
  return (
    <>
      <TouchableOpacity
        style={[styles.btn, loading && styles.btnDisabled]}
        onPress={onSubmit}
        disabled={loading}
        activeOpacity={0.85}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <>
            <Text style={styles.btnText}>KIRIM LAPORAN SEKARANG</Text>
            <Send size={16} color="#fff" />
          </>
        )}
      </TouchableOpacity>

      <View style={styles.badgesRow}>
        {BADGES.map(({ icon: Icon, label, sub, color, bg }) => (
          <View key={label} style={styles.trustCard}>
            <View style={[styles.trustIcon, { backgroundColor: bg }]}>
              <Icon size={16} color={color} />
            </View>
            <View>
              <Text style={styles.trustTitle}>{label}</Text>
              <Text style={styles.trustSub}>{sub}</Text>
            </View>
          </View>
        ))}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  btn:         { flexDirection: "row", alignItems: "center", justifyContent: "center", backgroundColor: "#4f46e5", paddingVertical: 16, borderRadius: 16, shadowColor: "#4f46e5", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 4, marginBottom: 20 },
  btnDisabled: { backgroundColor: "#94a3b8", shadowOpacity: 0 },
  btnText:     { color: "#fff", fontWeight: "800", fontSize: 13, marginRight: 8, letterSpacing: 0.5 },
  badgesRow:   { flexDirection: "row", justifyContent: "space-between" },
  trustCard:   { flex: 1, flexDirection: "row", alignItems: "center", backgroundColor: "#fff", padding: 12, borderRadius: 16, borderWidth: 1, borderColor: "#f1f5f9", marginRight: 10 },
  trustIcon:   { width: 32, height: 32, borderRadius: 8, alignItems: "center", justifyContent: "center", marginRight: 8 },
  trustTitle:  { fontSize: 11, fontWeight: "700", color: "#1e293b" },
  trustSub:    { fontSize: 9, color: "#64748b", marginTop: 1 },
});