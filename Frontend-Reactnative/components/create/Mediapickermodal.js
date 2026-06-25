// ─── components/create/MediaPickerModal.jsx ──────────────────────────────────
import React from "react";
import {
  Modal,
  Pressable,
  View,
  Text,
  TouchableOpacity,
  Platform,
  StyleSheet,
} from "react-native";
import { Camera, Image as ImageIcon } from "lucide-react-native";

export default function MediaPickerModal({ visible, remaining, onCamera, onGallery, onClose }) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
          <View style={styles.handle} />
          <Text style={styles.title}>Tambah Media Bukti</Text>
          <Text style={styles.sub}>Sisa slot: {remaining} file</Text>

          {/* Kamera */}
          <TouchableOpacity style={styles.option} onPress={onCamera}>
            <View style={[styles.iconWrap, { backgroundColor: "#eef2ff" }]}>
              <Camera size={22} color="#4f46e5" />
            </View>
            <View style={styles.optionText}>
              <Text style={styles.optionTitle}>Buka Kamera</Text>
              <Text style={styles.optionSub}>Ambil foto atau rekam video langsung</Text>
            </View>
          </TouchableOpacity>

          {/* Galeri */}
          <TouchableOpacity style={styles.option} onPress={onGallery}>
            <View style={[styles.iconWrap, { backgroundColor: "#f0fdf4" }]}>
              <ImageIcon size={22} color="#22c55e" />
            </View>
            <View style={styles.optionText}>
              <Text style={styles.optionTitle}>Pilih dari Galeri</Text>
              <Text style={styles.optionSub}>Foto/video yang sudah tersimpan</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
            <Text style={styles.cancelText}>Batal</Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop:    { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "flex-end" },
  sheet:       { backgroundColor: "#fff", borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, paddingBottom: Platform.OS === "ios" ? 40 : 24 },
  handle:      { width: 40, height: 4, borderRadius: 2, backgroundColor: "#e2e8f0", alignSelf: "center", marginBottom: 20 },
  title:       { fontSize: 16, fontWeight: "900", color: "#1e293b", textAlign: "center" },
  sub:         { fontSize: 11, color: "#94a3b8", fontWeight: "600", textAlign: "center", marginTop: 4, marginBottom: 20 },
  option:      { flexDirection: "row", alignItems: "center", padding: 16, borderRadius: 16, backgroundColor: "#f8fafc", marginBottom: 10 },
  iconWrap:    { width: 48, height: 48, borderRadius: 14, alignItems: "center", justifyContent: "center", marginRight: 14 },
  optionText:  { flex: 1 },
  optionTitle: { fontSize: 14, fontWeight: "800", color: "#1e293b" },
  optionSub:   { fontSize: 11, color: "#94a3b8", fontWeight: "500", marginTop: 2 },
  cancelBtn:   { marginTop: 6, padding: 14, alignItems: "center", borderRadius: 14, backgroundColor: "#f1f5f9" },
  cancelText:  { fontSize: 13, fontWeight: "800", color: "#64748b" },
});