// components/TopReportsWidget.jsx  (React Native)
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import { Eye, Crown, Medal, TrendingUp, Play, ImageOff } from "lucide-react-native";
import { apiFetch } from "../socket/api";

const BASE_URL = (process.env.EXPO_PUBLIC_API_URL ?? "http://172.20.10.2:5000").replace(/\/$/, "");

// ── Parse media_url (bisa JSON string atau array) ────────────────────────────
const getFirstMediaUrl = (mediaUrl) => {
  if (!mediaUrl) return null;
  let parsed = mediaUrl;
  if (typeof mediaUrl === "string") {
    try { parsed = JSON.parse(mediaUrl); } catch { parsed = mediaUrl; }
  }
  const raw = Array.isArray(parsed) ? parsed[0] : parsed;
  if (!raw) return null;
  if (/^https?:\/\//.test(raw)) return raw;
  return `${BASE_URL}${raw.startsWith("/") ? "" : "/"}${raw}`;
};

const isVideoUrl = (url) => /\.(mp4|webm|ogg|mov)$/i.test(url ?? "");

// ── Rank icon ────────────────────────────────────────────────────────────────
function RankIcon({ rank }) {
  if (rank === 1) return <Crown size={13} color="#f59e0b" fill="#f59e0b" />;
  if (rank === 2) return <Medal size={12} color="#94a3b8" fill="#94a3b8" />;
  if (rank === 3) return <Medal size={12} color="#f97316" fill="#f97316" />;
  return (
    <View style={styles.rankNumBadge}>
      <Text style={styles.rankNumText}>{rank}</Text>
    </View>
  );
}

// ── Thumbnail ────────────────────────────────────────────────────────────────
function MediaThumb({ mediaUrl, title }) {
  const [error, setError] = useState(false);
  const url = getFirstMediaUrl(mediaUrl);
  const isVideo = url && isVideoUrl(url);

  if (!url || error) {
    return (
      <View style={[styles.thumb, styles.thumbFallback]}>
        <ImageOff size={18} color="#94a3b8" />
      </View>
    );
  }

  if (isVideo) {
    return (
      <View style={[styles.thumb, { backgroundColor: "#0f172a" }]}>
        {/* React Native Video tidak di-import agar tidak ada dependency baru */}
        {/* Tampilkan thumbnail gelap + play icon */}
        <View style={styles.playOverlay}>
          <View style={styles.playCircle}>
            <Play size={10} color="#1e293b" fill="#1e293b" />
          </View>
        </View>
      </View>
    );
  }

  return (
    <Image
      source={{ uri: url }}
      style={styles.thumb}
      resizeMode="cover"
      onError={() => setError(true)}
    />
  );
}

// ── Skeleton card ─────────────────────────────────────────────────────────────
function SkeletonCard() {
  return (
    <View style={styles.skeletonCard}>
      <View style={styles.skeletonThumb} />
      <View style={{ gap: 6, flex: 1 }}>
        <View style={[styles.skeletonLine, { width: "85%" }]} />
        <View style={[styles.skeletonLine, { width: "60%", height: 9 }]} />
        <View style={[styles.skeletonLine, { width: "40%", height: 16, borderRadius: 20 }]} />
      </View>
    </View>
  );
}

// ── Report card horizontal ────────────────────────────────────────────────────
function TopReportCard({ report, index }) {
  const rank = index + 1;

  const cardBg =
    rank === 1 ? "#fffbeb"
    : rank === 2 ? "#f8fafc"
    : rank === 3 ? "#fff7ed"
    : "#ffffff";

  const cardBorder =
    rank === 1 ? "#fde68a"
    : rank === 2 ? "#e2e8f0"
    : rank === 3 ? "#fed7aa"
    : "#f1f5f9";

  return (
    <View style={[styles.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
      {/* Thumbnail + rank badge */}
      <View style={styles.thumbWrapper}>
        <MediaThumb mediaUrl={report.media_url} title={report.title} />
        <View style={styles.rankBadge}>
          <RankIcon rank={rank} />
        </View>
      </View>

      {/* Info */}
      <Text style={styles.cardTitle} numberOfLines={2}>{report.title}</Text>
      <Text style={styles.cardAuthor} numberOfLines={1}>
        oleh {report.name}
      </Text>

      {/* Views pill */}
      <View style={styles.viewsPill}>
        <Eye size={9} color="#6366f1" />
        <Text style={styles.viewsText}>
          {Number(report.total_views).toLocaleString("id-ID")}
        </Text>
        <Text style={styles.viewsLabel}> views</Text>
      </View>
    </View>
  );
}

// ── Main Widget ───────────────────────────────────────────────────────────────
export default function TopReportsWidget() {
  const [topReports, setTopReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    apiFetch("/api/analytics/top-reports")
      .then((data) => {
        const list = data?.data ?? data;
        setTopReports(Array.isArray(list) ? list : []);
      })
      .catch((err) => {
        console.error("TopReportsWidget:", err);
        setError("Gagal memuat data.");
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <View style={styles.section}>
      {/* Header */}
      <View style={styles.sectionHeader}>
        <TrendingUp size={15} color="#6366f1" />
        <Text style={styles.sectionTitle}>Laporan Terpopuler</Text>
        <View style={styles.topBadge}>
          <Text style={styles.topBadgeText}>TOP 10</Text>
        </View>
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.skeletonRow}>
          {[...Array(3)].map((_, i) => <SkeletonCard key={i} />)}
        </View>
      ) : error ? (
        <View style={styles.centerMsg}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : topReports.length === 0 ? (
        <View style={styles.centerMsg}>
          <Text style={styles.emptyText}>Belum ada data.</Text>
        </View>
      ) : (
        <FlatList
          data={topReports}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item, index }) => (
            <TopReportCard report={item} index={index} />
          )}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          snapToInterval={156} // lebar card + gap
          decelerationRate="fast"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    backgroundColor: "#fff",
    paddingTop: 16,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0f172a",
    flex: 1,
  },
  topBadge: {
    backgroundColor: "#eef2ff",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 20,
  },
  topBadgeText: {
    fontSize: 9,
    fontWeight: "800",
    color: "#6366f1",
    letterSpacing: 0.5,
  },

  // ── Card ────────────────────────────────────────────────────────────────────
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 10,
  },
  card: {
    width: 146,
    borderRadius: 16,
    borderWidth: 1,
    padding: 10,
    gap: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  thumbWrapper: {
    position: "relative",
  },
  thumb: {
    width: "100%",
    height: 90,
    borderRadius: 10,
    backgroundColor: "#f1f5f9",
  },
  thumbFallback: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f1f5f9",
  },
  rankBadge: {
    position: "absolute",
    top: -4,
    left: -4,
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  rankNumBadge: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
  },
  rankNumText: {
    fontSize: 9,
    fontWeight: "900",
    color: "#64748b",
  },
  playOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.35)",
    borderRadius: 10,
  },
  playCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.9)",
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#1e293b",
    lineHeight: 16,
  },
  cardAuthor: {
    fontSize: 10,
    color: "#94a3b8",
    fontWeight: "500",
  },
  viewsPill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: "#eef2ff",
    borderRadius: 20,
    paddingHorizontal: 7,
    paddingVertical: 3,
    gap: 3,
  },
  viewsText: {
    fontSize: 10,
    fontWeight: "800",
    color: "#6366f1",
  },
  viewsLabel: {
    fontSize: 10,
    color: "#94a3b8",
    fontWeight: "500",
  },

  // ── Skeleton ─────────────────────────────────────────────────────────────────
  skeletonRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 10,
  },
  skeletonCard: {
    width: 146,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#f1f5f9",
    padding: 10,
    gap: 8,
    backgroundColor: "#fafafa",
  },
  skeletonThumb: {
    width: "100%",
    height: 90,
    borderRadius: 10,
    backgroundColor: "#e2e8f0",
  },
  skeletonLine: {
    height: 11,
    borderRadius: 6,
    backgroundColor: "#e2e8f0",
  },

  // ── State ─────────────────────────────────────────────────────────────────────
  centerMsg: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  errorText: {
    fontSize: 12,
    color: "#f87171",
    fontWeight: "600",
  },
  emptyText: {
    fontSize: 12,
    color: "#94a3b8",
    fontWeight: "600",
  },
});