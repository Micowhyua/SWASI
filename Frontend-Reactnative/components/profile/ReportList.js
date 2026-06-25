import React from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  FlatList,
  StyleSheet,
} from "react-native";
import { API, C } from "./config";

const TABS = [
  { id: "all",      label: "Semua" },
  { id: "video",    label: "Video" },
  { id: "favorite", label: "Favorit" },
  { id: "liked",    label: "Disukai" },
];

function filterReports(reports, tab) {
  switch (tab) {
    case "video":    return reports.filter((r) => r.media_type === "video");
    case "favorite": return reports.filter((r) => r.is_favorited);
    case "liked":    return reports.filter((r) => r.is_liked);
    default:         return reports;
  }
}

export default function ReportList({ reports, activeTab, onTabChange, onReportPress }) {
 console.log(
  reports.map((r) => ({
    id: r.id,
    liked: r.is_liked,
    favorite: r.is_favorited,
  }))
);
const displayed = filterReports(reports, activeTab);
  const renderItem = ({ item: report }) => {
    let fileUrl = null;
    try {
      const files =
        typeof report.media_url === "string"
          ? JSON.parse(report.media_url)
          : report.media_url;
      if (files?.length > 0) fileUrl = `${API}${files[0]}`;
    } catch {}

    return (
      // ── Navigasi ke detail report saat card diklik ──────────────────────────
      <TouchableOpacity
        style={styles.item}
        activeOpacity={0.75}
        onPress={() => onReportPress?.(report)}
      >
        <View style={styles.thumb}>
          {fileUrl ? (
            <Image source={{ uri: fileUrl }} style={styles.thumbImg} />
          ) : (
            <View style={styles.thumbPlaceholder}>
              <Text style={{ fontSize: 20 }}>
                {report.media_type === "video" ? "🎬" : "🖼"}
              </Text>
            </View>
          )}
        </View>
        <View style={styles.meta}>
          <View style={styles.badgeRow}>
            <View style={styles.typeBadge}>
              <Text style={styles.typeBadgeText}>
                {report.media_type === "video" ? "MP4 / Clip" : "Image / Doc"}
              </Text>
            </View>
            <Text style={styles.reportId}>
              #{report.id?.toString().slice(-4) ?? "00"}
            </Text>
          </View>
          <Text style={styles.title} numberOfLines={1}>
            Peninjauan berkas lampiran sistem laporan
          </Text>
          <Text style={styles.sub}>Ketuk untuk melihat detail laporan</Text>
        </View>

        {/* Chevron penanda bisa diklik */}
        <Text style={styles.chevron}>›</Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={{ flex: 1 }}>
      {/* Tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabsRow}
        style={styles.tabsContainer}
      >
        {TABS.map(({ id, label }) => (
          <TouchableOpacity
            key={id}
            onPress={() => onTabChange(id)}
            style={[styles.tabBtn, activeTab === id && styles.tabBtnActive]}
          >
            <Text style={[styles.tabBtnText, activeTab === id && styles.tabBtnTextActive]}>
              {label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* List */}
      {displayed.length > 0 ? (
        <FlatList
          data={displayed}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          scrollEnabled={false}
          contentContainerStyle={{ gap: 10, marginTop: 12 }}
        />
      ) : (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>📂</Text>
          <Text style={styles.emptyTitle}>Arsip Berkas Kosong</Text>
          <Text style={styles.emptyText}>Tidak ada entri data pada kategori ini</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  // Tabs
  tabsContainer:    { backgroundColor: C.white, borderRadius: 14, borderWidth: 1, borderColor: C.slate100 },
  tabsRow:          { flexDirection: "row", padding: 6, gap: 6 },
  tabBtn:           { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 10 },
  tabBtnActive:     { backgroundColor: C.slate900 },
  tabBtnText:       { fontSize: 12, fontWeight: "600", color: C.slate500 },
  tabBtnTextActive: { color: "#fff" },

  // Report item
  item: {
    flexDirection: "row",
    backgroundColor: C.white,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: C.slate100,
    alignItems: "center",
    gap: 14,
  },
  thumb:            { width: 64, height: 64, borderRadius: 10, overflow: "hidden", backgroundColor: C.slate100, borderWidth: 1, borderColor: C.slate100 },
  thumbImg:         { width: 64, height: 64 },
  thumbPlaceholder: { width: 64, height: 64, justifyContent: "center", alignItems: "center" },
  meta:             { flex: 1, minWidth: 0 },
  badgeRow:         { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 4 },
  typeBadge:        { backgroundColor: C.slate100, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  typeBadgeText:    { fontSize: 10, fontWeight: "700", color: C.slate600, textTransform: "uppercase" },
  reportId:         { fontSize: 11, color: C.slate400 },
  title:            { fontSize: 12, fontWeight: "700", color: C.slate700 },
  sub:              { fontSize: 11, color: C.slate400, marginTop: 2 },
  chevron:          { fontSize: 22, color: C.slate300, fontWeight: "300" },

  // Empty
  empty:      { marginTop: 16, backgroundColor: C.white, borderRadius: 18, borderWidth: 1, borderColor: C.slate200, borderStyle: "dashed", paddingVertical: 60, alignItems: "center" },
  emptyIcon:  { fontSize: 36, marginBottom: 8 },
  emptyTitle: { fontSize: 12, fontWeight: "700", textTransform: "uppercase", letterSpacing: 1, color: C.slate400 },
  emptyText:  { fontSize: 11, color: C.slate400, marginTop: 4 },
});