import React from "react";
import { View, Text, TextInput, StyleSheet } from "react-native";
import { C } from "./config";

export default function OTPInput({ value, onChangeText }) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>Kode OTP</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={(t) => onChangeText(t.replace(/\D/g, ""))}
        placeholder="••••••"
        placeholderTextColor="#cbd5e1"
        keyboardType="number-pad"
        maxLength={6}
        textAlign="center"
      />
      <Text style={styles.hint}>Berlaku selama 5 menit</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap:  { marginBottom: 14 },
  label: { fontSize: 11, fontWeight: "700", color: C.slate500, textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 6 },
  input: {
    backgroundColor: C.slate50,
    borderWidth: 1,
    borderColor: C.slate200,
    borderRadius: 14,
    paddingVertical: 16,
    fontSize: 28,
    fontWeight: "800",
    color: C.slate800,
    letterSpacing: 14,
    textAlign: "center",
  },
  hint: { fontSize: 11, color: C.slate400, textAlign: "center", marginTop: 6 },
});