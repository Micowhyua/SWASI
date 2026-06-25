import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { C } from "./config";

export default function StatusBanner({ error, success }) {
  if (!error && !success) return null;
  const isError = !!error;
  return (
    <View style={[styles.banner, isError ? styles.bannerError : styles.bannerSuccess]}>
      <Text style={isError ? styles.bannerTextError : styles.bannerTextSuccess}>
        {isError ? "⚠ " : "✓ "}
        {error || success}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 14,
  },
  bannerError:       { backgroundColor: C.redBg, borderColor: "#fecaca" },
  bannerSuccess:     { backgroundColor: C.emBg,  borderColor: "#a7f3d0" },
  bannerTextError:   { fontSize: 13, color: "#b91c1c", fontWeight: "600", flex: 1 },
  bannerTextSuccess: { fontSize: 13, color: "#065f46", fontWeight: "600", flex: 1 },
});