import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import { C } from "./config";

export default function FieldInput({ label, value, onChangeText, placeholder, secureTextEntry, keyboardType }) {
  const [show, setShow] = useState(false);
  const isPassword = secureTextEntry;

  return (
    <View style={styles.wrap}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={styles.row}>
        <TextInput
          style={[styles.input, isPassword && { paddingRight: 44 }]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#94a3b8"
          secureTextEntry={isPassword && !show}
          keyboardType={keyboardType ?? "default"}
          autoCapitalize="none"
        />
        {isPassword && (
          <TouchableOpacity onPress={() => setShow((s) => !s)} style={styles.eye}>
            <Text style={styles.eyeIcon}>{show ? "🙈" : "👁"}</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap:    { marginBottom: 14 },
  label:   { fontSize: 11, fontWeight: "700", color: C.slate500, textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 6 },
  row:     { flexDirection: "row", alignItems: "center" },
  input:   {
    flex: 1,
    backgroundColor: C.slate50,
    borderWidth: 1,
    borderColor: C.slate200,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    color: C.slate800,
  },
  eye:     { position: "absolute", right: 12 },
  eyeIcon: { fontSize: 16 },
});