import React from "react";
import { TouchableOpacity, Text, ActivityIndicator, StyleSheet } from "react-native";

export default function PrimaryButton({ loading, onPress, children, variant = "primary" }) {
  const bgColor =
    variant === "danger" ? "#ef4444" : variant === "ghost" ? "#f1f5f9" : "#2563eb";
  const textColor = variant === "ghost" ? "#1e293b" : "#ffffff";

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={loading}
      activeOpacity={0.85}
      style={[styles.btn, { backgroundColor: bgColor, opacity: loading ? 0.6 : 1 }]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} size="small" />
      ) : (
        <Text style={[styles.btnText, { color: textColor }]}>{children}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn:     { borderRadius: 14, paddingVertical: 13, alignItems: "center", justifyContent: "center" },
  btnText: { fontSize: 14, fontWeight: "700" },
});