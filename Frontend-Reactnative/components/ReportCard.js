import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
} from "react-native";
import {
  Heart,
  MessageCircle,
  Bookmark,
  BookmarkCheck,
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  MapPin,
} from "lucide-react-native";
import PriorityBadge from "./Prioritybadge";
import MediaCarousel from "./Mediacarousel";
import MiniMap from "./Minimap";

// ─── Config ───────────────────────────────────────────────────────────────────
const BASE_URL = (process.env.EXPO_PUBLIC_API_URL ?? "http://172.20.10.2:5000").replace(/\/$/, "");

// Backend mengirim full URL dengan host localhost — fungsi ini ganti ke IP device/emulator
const fixPhotoUrl = (url) => {
  if (!url) return null;
  if (url.startsWith("/")) return `${BASE_URL}${url}`;
  if (/^https?:\/\/(localhost|127\.0\.0\.1)/.test(url)) {
    const host = BASE_URL.replace(/^(https?:\/\/[^/]+).*/, "$1");
    return url.replace(/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/, host);
  }
  return url;
};

const STATUS_CONFIG = {
  pending:  { icon: Clock,        color: "#f97316", label: "Menunggu" },
  approved: { icon: CheckCircle,  color: "#22c55e", label: "Disetujui" },
  rejected: { icon: XCircle,      color: "#ef4444", label: "Ditolak" },
};

function parseMediaFiles(media_url) {
  try {
    if (!media_url) return [];
    const parsed =
      typeof media_url === "string" ? JSON.parse(media_url) : media_url;
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function ReportCard({
  report,
  onComment,
  onLike,
  onFavorite,
  isCardActive,
}) {
  const mediaFiles = parseMediaFiles(report.media_url);
  const statusCfg = STATUS_CONFIG[report.status] || STATUS_CONFIG.pending;
  const StatusIcon = statusCfg.icon;

  const isAnon = !!report.is_anonymous;
  const initials = isAnon
    ? "A"
    : (report.user_name?.charAt(0) || "U").toUpperCase();

  // user_photo_url dikirim backend sebagai full URL (http://localhost:5000/uploads/...)
  // fixPhotoUrl mengganti localhost → IP yang bisa diakses device
  // Laporan anonim → selalu null, tidak tampilkan foto
  const photoUri = isAnon ? null : fixPhotoUrl(report.user_photo_url);

  return (
    <View style={styles.card}>
      {/* Avatar */}
      <View style={styles.avatarWrapper}>
        <View style={styles.avatar}>
          {photoUri ? (
            <Image
              key={photoUri}
              source={{ uri: photoUri }}
              style={styles.avatarImage}
              onError={() => {}}
            />
          ) : (
            <Text style={styles.avatarText}>{initials}</Text>
          )}
        </View>
      </View>

      <View style={styles.content}>
        {/* Header */}
        <View style={styles.headerRow}>
          <Text style={styles.userName} numberOfLines={1}>
            {isAnon ? "Anonim" : report.user_name}
          </Text>
          <Text style={styles.dateText}>
            •{" "}
            {new Date(report.created_at).toLocaleDateString("id-ID", {
              day: "numeric",
              month: "short",
            })}
          </Text>
        </View>

        {/* Category + Priority badges */}
        <View style={styles.badgeRow}>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>
              {report.category?.toUpperCase()}
            </Text>
          </View>
          {report.priority && <PriorityBadge priority={report.priority} />}
        </View>

        {/* Description */}
       <Text style={styles.title} numberOfLines={2}>
        {report.title || "Tanpa Judul"}
      </Text>

      {/* Description */}
      <Text style={styles.description} numberOfLines={3}>
        {report.description}
      </Text>
        {/* Media Carousel */}
        {mediaFiles.length > 0 && (
          <View style={{ marginTop: 10 }}>
            <MediaCarousel
              mediaFiles={mediaFiles}
              isCardActive={isCardActive}
            />
          </View>
        )}

        {/* Mini Map */}
        {report.latitude && report.longitude && (
          <View style={{ marginTop: 10 }}>
            <MiniMap
              latitude={parseFloat(report.latitude)}
              longitude={parseFloat(report.longitude)}
            />
            <View style={styles.locationBadge}>
              <MapPin size={9} color="#4f46e5" />
              <Text style={styles.locationText} numberOfLines={1}>
                {report.location || "Lokasi Kejadian"}
              </Text>
            </View>
          </View>
        )}

        {/* Action Bar */}
        <View style={styles.actionBar}>
          <View style={styles.actionsLeft}>
            {/* Like */}
            {report.status !== "rejected" && (
              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => onLike?.(report.id)}
                activeOpacity={0.7}
              >
                <Heart
                  size={16}
                  color={report.is_liked ? "#ef4444" : "#94a3b8"}
                  fill={report.is_liked ? "#ef4444" : "none"}
                />
                <Text
                  style={[
                    styles.actionCount,
                    report.is_liked && { color: "#ef4444" },
                  ]}
                >
                  {report.likes_count || 0}
                </Text>
              </TouchableOpacity>
            )}

            {/* Comment */}
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => onComment?.(report)}
              activeOpacity={0.7}
            >
              <MessageCircle size={16} color="#94a3b8" />
              <Text style={styles.actionCount}>Diskusi</Text>
            </TouchableOpacity>

            {/* Bookmark */}
            {report.status !== "rejected" && (
              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => onFavorite?.(report.id)}
                activeOpacity={0.7}
              >
                {report.is_favorited ? (
                  <BookmarkCheck size={16} color="#eab308" fill="#eab308" />
                ) : (
                  <Bookmark size={16} color="#94a3b8" />
                )}
              </TouchableOpacity>
            )}

            {/* Status */}
            <View style={[styles.statusBadge, { borderColor: statusCfg.color + "40" }]}>
              <StatusIcon size={10} color={statusCfg.color} />
              <Text style={[styles.statusText, { color: statusCfg.color }]}>
                {statusCfg.label}
              </Text>
            </View>
          </View>

          {/* Views */}
          <View style={styles.viewsRow}>
            <Eye size={12} color="#94a3b8" />
            <Text style={styles.viewsText}>{report.views_count || 0}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  avatarWrapper: {
    paddingTop: 2,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#eef2ff",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  avatarImage: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  avatarText: {
    color: "#4f46e5",
    fontWeight: "800",
    fontSize: 16,
  },
  content: {
    flex: 1,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  userName: {
    fontWeight: "700",
    fontSize: 14,
    color: "#111827",
    flexShrink: 1,
  },
  dateText: {
    fontSize: 11,
    color: "#94a3b8",
  },
  badgeRow: {
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
    marginBottom: 6,
    flexWrap: "wrap",
  },
  categoryBadge: {
    backgroundColor: "#eef2ff",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  categoryText: {
    color: "#4f46e5",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  description: {
    fontSize: 13,
    color: "#374151",
    lineHeight: 19,
  },
  title: {
  fontSize: 16,
  fontWeight: "700",
  color: "#0f172a",
  marginBottom: 6,
},

description: {
  fontSize: 13,
  color: "#64748b",
  lineHeight: 20,
},
  locationBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 6,
    backgroundColor: "#eef2ff",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  locationText: {
    fontSize: 10,
    color: "#4338ca",
    fontWeight: "600",
    flex: 1,
  },
  actionBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 12,
  },
  actionsLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 4,
  },
  actionCount: {
    fontSize: 11,
    color: "#94a3b8",
    fontWeight: "700",
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
    backgroundColor: "#f8fafc",
    marginLeft: 4,
  },
  statusText: {
    fontSize: 9,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  viewsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  viewsText: {
    fontSize: 10,
    color: "#94a3b8",
    fontWeight: "600",
  },
});