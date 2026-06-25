// components/PriorityBadge.js
import React from "react";
import { View, Text, StyleSheet } from "react-native";

const PRIORITY_CONFIG = {
  low: {
    label: "Low",
    containerColor: "#dcfce7",
    borderColor: "#bbf7d0",
    textColor: "#15803d",
    dotColor: "#22c55e",
  },
  medium: {
    label: "Medium",
    containerColor: "#fff7ed",
    borderColor: "#fed7aa",
    textColor: "#ea580c",
    dotColor: "#f97316",
  },
  high: {
    label: "High",
    containerColor: "#fef2f2",
    borderColor: "#fecaca",
    textColor: "#dc2626",
    dotColor: "#ef4444",
  },
};

export default function PriorityBadge({ priority }) {
  const cfg = PRIORITY_CONFIG[priority] || PRIORITY_CONFIG.low;
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: cfg.containerColor, borderColor: cfg.borderColor },
      ]}
    >
      <View style={[styles.dot, { backgroundColor: cfg.dotColor }]} />
      <Text style={[styles.label, { color: cfg.textColor }]}>
        {cfg.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    borderWidth: 1,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  label: {
    fontSize: 9,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
});