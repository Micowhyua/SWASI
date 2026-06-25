// ─── components/create/CategorySection.jsx ───────────────────────────────────
import React from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from "react-native";
import { CATEGORY_OPTIONS } from "./config";

export default function CategorySection({ value, onChange }) {
  return (
    <View style={styles.section}>
      <Text style={styles.label}>🏷️ Kategori</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingVertical: 2 }}
      >
        {CATEGORY_OPTIONS.map((opt) => {
          const active = value === opt.value;
          return (
            <TouchableOpacity
              key={opt.value}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => onChange(opt.value)}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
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
  label: {
    fontSize: 11,
    fontWeight: "800",
    color: "#475569",
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginBottom: 10,
  },
  chip:          { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: "#e2e8f0", backgroundColor: "#f8fafc", marginRight: 8 },
  chipActive:    { backgroundColor: "#4f46e5", borderColor: "#4f46e5" },
  chipText:      { fontSize: 12, fontWeight: "700", color: "#475569" },
  chipTextActive:{ color: "#fff" },
});