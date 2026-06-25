// ─── components/create/AnonToggle.jsx ────────────────────────────────────────
import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Eye, EyeOff } from "lucide-react-native";

export default function AnonToggle({ value, onChange }) {
  return (
    <TouchableOpacity
      style={[styles.wrap, value && styles.wrapActive]}
      onPress={() => onChange(!value)}
      activeOpacity={0.85}
    >
      <View style={styles.left}>
        <View style={[styles.icon, value && styles.iconActive]}>
          {value ? <EyeOff size={18} color="#fff" /> : <Eye size={18} color="#64748b" />}
        </View>
        <View>
          <Text style={[styles.title, value && { color: "#fff" }]}>Lapor Secara Anonim</Text>
          <Text style={[styles.sub, value && { color: "#94a3b8" }]}>
            Nama Anda disembunyikan dari publik
          </Text>
        </View>
      </View>

      <View style={[styles.toggle, value && styles.toggleActive]}>
        <View style={[styles.knob, value ? styles.knobOn : styles.knobOff]} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrap:        { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "#fff", padding: 16, borderRadius: 20, borderWidth: 1, borderColor: "#f1f5f9", marginBottom: 14 },
  wrapActive:  { backgroundColor: "#1e293b", borderColor: "#1e293b" },
  left:        { flexDirection: "row", alignItems: "center" },
  icon:        { width: 36, height: 36, borderRadius: 10, backgroundColor: "#f1f5f9", alignItems: "center", justifyContent: "center", marginRight: 12 },
  iconActive:  { backgroundColor: "rgba(255,255,255,0.15)" },
  title:       { fontSize: 13, fontWeight: "700", color: "#1e293b" },
  sub:         { fontSize: 11, color: "#64748b", marginTop: 2 },
  toggle:      { width: 44, height: 24, borderRadius: 999, backgroundColor: "#cbd5e1", padding: 2 },
  toggleActive:{ backgroundColor: "#22c55e" },
  knob:        { width: 20, height: 20, borderRadius: 10, backgroundColor: "#fff" },
  knobOn:      { alignSelf: "flex-end" },
  knobOff:     { alignSelf: "flex-start" },
});