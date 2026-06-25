import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import Avatar from "./Avatar";
import { C } from "./config";

export default function ProfileCard({ user, reports, onPhotoPress, onAccountPress }) {
  return (
    <View style={styles.card}>
      <View style={styles.center}>
        <Avatar user={user} size="lg" onPress={onPhotoPress} />
        <Text style={styles.name}>{user?.name}</Text>
        <Text style={styles.sub}>ID Pengguna Berizin</Text>
      </View>

      <View style={styles.divider} />

      <View style={styles.metaRow}>
        <Text style={styles.metaLabel}>Metode Otorisasi</Text>
        <View style={styles.badgeBlue}>
          <Text style={styles.badgeBlueText}>{user?.is_google_user ? "Google SSO" : "Kredensial Mandiri"}</Text>
        </View>
      </View>
      <View style={[styles.metaRow, { marginTop: 10 }]}>
        <Text style={styles.metaLabel}>Total Distribusi</Text>
        <View style={styles.badgeGray}>
          <Text style={styles.badgeGrayText}>{reports.length} File</Text>
        </View>
      </View>

      <TouchableOpacity onPress={onAccountPress} style={styles.secBtn}>
        <Text style={styles.secBtnText}>🛡  Kelola Keamanan Kontak</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card:         { backgroundColor: C.white, borderRadius: 18, padding: 20, borderWidth: 1, borderColor: C.slate100, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  center:       { alignItems: "center", marginBottom: 16 },
  name:         { fontSize: 18, fontWeight: "800", color: C.slate900, marginTop: 12, letterSpacing: -0.3 },
  sub:          { fontSize: 11, color: C.slate400, fontWeight: "600", textTransform: "uppercase", letterSpacing: 1, marginTop: 4 },
  divider:      { height: 1, backgroundColor: C.slate100, marginBottom: 14 },
  metaRow:      { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 2 },
  metaLabel:    { fontSize: 12, color: C.slate500, fontWeight: "600" },
  badgeBlue:    { backgroundColor: C.blue50, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 8 },
  badgeBlueText:{ fontSize: 11, color: C.blue600, fontWeight: "700" },
  badgeGray:    { backgroundColor: C.slate100, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 8 },
  badgeGrayText:{ fontSize: 11, color: C.slate700, fontWeight: "700" },
  secBtn:       { marginTop: 16, borderWidth: 1, borderColor: C.slate200, borderRadius: 14, paddingVertical: 10, alignItems: "center", backgroundColor: C.slate50 },
  secBtnText:   { fontSize: 13, fontWeight: "600", color: C.slate700 },
});