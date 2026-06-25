// ─── components/create/MediaSection.jsx ──────────────────────────────────────
import React from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from "react-native";
import { Camera } from "lucide-react-native";
import MediaThumb from "./Mediathumb";

export default function MediaSection({ mediaFiles, onAdd, onRemove }) {
  return (
    <View style={styles.section}>
      <Text style={styles.label}>📸 Bukti Media ({mediaFiles.length}/5)</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ flexDirection: "row" }}
        contentContainerStyle={{ paddingRight: 8 }}
      >
        {mediaFiles.map((file, i) => (
          <MediaThumb
            key={`${file.uri}-${i}`}
            file={file}
            index={i}
            onRemove={onRemove}
          />
        ))}

        {mediaFiles.length < 5 && (
          <TouchableOpacity style={styles.addBtn} onPress={onAdd}>
            <Camera size={22} color="#94a3b8" />
            <Text style={styles.addText}>Tambah</Text>
          </TouchableOpacity>
        )}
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
  addBtn: {
    width: 80,
    height: 80,
    borderRadius: 12,
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: "#cbd5e1",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f8fafc",
  },
  addText: { fontSize: 10, color: "#94a3b8", fontWeight: "600", marginTop: 4 },
});