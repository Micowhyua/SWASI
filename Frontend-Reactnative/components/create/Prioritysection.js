// ─── components/create/PrioritySection.jsx ───────────────────────────────────
import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { AlertTriangle } from "lucide-react-native";
import { PRIORITY_CONFIG } from "./config";

const HINTS = {
  low:    "Masalah umum, tidak mendesak",
  medium: "Perlu perhatian dalam waktu dekat",
  high:   "Butuh penanganan segera!",
};

export default function PrioritySection({ value, onChange }) {
  const cfg = PRIORITY_CONFIG[value];

  return (
    <View style={styles.section}>
      <Text style={styles.label}>⚡ Tingkat Urgensi</Text>
      <View style={styles.row}>
        {Object.entries(PRIORITY_CONFIG).map(([key, c]) => {
          const active = value === key;
          return (
            <TouchableOpacity
              key={key}
              style={[
                styles.btn,
                {
                  backgroundColor: active ? c.activeColor : c.bgColor,
                  borderColor: active ? c.activeColor : c.activeColor + "50",
                },
              ]}
              onPress={() => onChange(key)}
            >
              <Text style={styles.emoji}>{c.emoji}</Text>
              <Text style={[styles.btnLabel, { color: active ? "#fff" : c.textColor }]}>
                {c.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={[styles.hint, { backgroundColor: cfg.bgColor }]}>
        <AlertTriangle size={12} color={cfg.textColor} />
        <Text style={[styles.hintText, { color: cfg.textColor }]}>{HINTS[value]}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: "#f1f5f9",
    marginBottom: 14,
  },
  label:    { fontSize: 11, fontWeight: "800", color: "#475569", textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 10 },
  row:      { flexDirection: "row", marginBottom: 10 },
  btn:      { flex: 1, alignItems: "center", paddingVertical: 12, borderRadius: 14, borderWidth: 1.5, marginRight: 8 },
  emoji:    { fontSize: 18 },
  btnLabel: { fontSize: 10, fontWeight: "800", textTransform: "uppercase", letterSpacing: 0.4, marginTop: 2 },
  hint:     { flexDirection: "row", alignItems: "center", padding: 10, borderRadius: 12, marginTop: 4 },
  hintText: { fontSize: 11, fontWeight: "600", marginLeft: 6 },
});