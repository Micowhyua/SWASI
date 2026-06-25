import React, { useState, useRef } from "react";
import {
  View,
  Image,
  Text,
  TouchableOpacity,
  FlatList,
  Dimensions,
  StyleSheet,
  Modal,
  Platform,
} from "react-native";
import { useVideoPlayer, VideoView } from "expo-video";
import { X, Maximize2, Play } from "lucide-react-native";
import { BASE_URL } from "../socket/api";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");
const CARD_HEIGHT = 240;

const getFileUrl = (path) => {
  if (!path) return "";
  return path.startsWith("http") ? path : `${BASE_URL}${path}`;
};

const getFileType = (path) => {
  if (!path || typeof path !== "string") return "image";
  try {
    const ext = path.split("?")[0].split(".").pop().toLowerCase();
    return ["mp4", "webm", "ogg", "mov", "avi"].includes(ext) ? "video" : "image";
  } catch {
    return "image";
  }
};

// ─── Video Item ───────────────────────────────────────────────────────────────
function VideoItem({ url, isActive }) {
  const [error, setError] = useState(false);

  const player = useVideoPlayer(url, (p) => {
    p.loop   = true;
    p.muted  = false;
    p.volume = 1.0;
  });

  React.useEffect(() => {
    if (!player) return;
    if (isActive) {
      player.play();
    } else {
      player.pause();
    }
  }, [isActive, player]);

  if (error) {
    return (
      <View style={[styles.mediaItem, styles.errorBox]}>
        <Text style={styles.errorText}>⚠️ Video tidak dapat diputar</Text>
      </View>
    );
  }

  return (
    <View style={styles.mediaItem}>
      <VideoView
        player={player}
        style={styles.mediaContent}
        contentFit="cover"
        nativeControls={false}
        onError={() => setError(true)}
      />
      {/* Overlay pause icon saat tidak aktif */}
      {!isActive && (
        <View style={styles.pauseOverlay}>
          <Play size={32} color="#fff" fill="#fff" />
        </View>
      )}
      <View style={styles.videoBadge}>
        <Text style={styles.videoBadgeText}>VIDEO</Text>
      </View>
    </View>
  );
}

// ─── Video Fullscreen ─────────────────────────────────────────────────────────
function VideoFullScreen({ url }) {
  const player = useVideoPlayer(url, (p) => {
    p.loop   = true;
    p.muted  = false;
    p.volume = 1.0;
    p.play();
  });

  return (
    <VideoView
      player={player}
      style={styles.fullScreenMediaStyle}
      contentFit="contain"
      nativeControls={true}
    />
  );
}

// ─── Media Item wrapper ───────────────────────────────────────────────────────
function MediaItem({ file, isActive }) {
  const url  = getFileUrl(file);
  const type = getFileType(file);

  if (!url) return null;

  if (type === "video") {
    return <VideoItem url={url} isActive={isActive} />;
  }

  return (
    <View style={styles.mediaItem}>
      <Image
        source={{ uri: url }}
        style={styles.mediaContent}
        resizeMode="cover"
      />
    </View>
  );
}

// ─── Carousel utama ───────────────────────────────────────────────────────────
export default function MediaCarousel({ mediaFiles, isCardActive = true }) {
  const [currentIndex,    setCurrentIndex]    = useState(0);
  const [fullScreenMedia, setFullScreenMedia] = useState(null);
  const flatListRef = useRef(null);

  if (!mediaFiles || !Array.isArray(mediaFiles) || mediaFiles.length === 0) return null;

  const total = mediaFiles.length;

  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems?.length > 0) {
      setCurrentIndex(viewableItems[0].index ?? 0);
    }
  }).current;

  const handleFullScreenPress = () => {
    const active = mediaFiles[currentIndex];
    if (active) setFullScreenMedia(active);
  };

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={mediaFiles}
        keyExtractor={(_, i) => i.toString()}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{ viewAreaCoveragePercentThreshold: 80 }}
        renderItem={({ item, index }) => (
          <MediaItem
            file={item}
            isActive={index === currentIndex && !fullScreenMedia && isCardActive}
          />
        )}
      />

      {/* Tombol lihat penuh */}
      <TouchableOpacity
        style={styles.fixedExpandBtn}
        onPress={handleFullScreenPress}
        activeOpacity={0.8}
      >
        <Maximize2 size={12} color="#fff" />
        <Text style={styles.expandBtnText}>Lihat Penuh</Text>
      </TouchableOpacity>

      {total > 1 && (
        <>
          <View style={styles.counterBadge}>
            <Text style={styles.counterText}>{currentIndex + 1} / {total}</Text>
          </View>
          <View style={styles.dotsRow}>
            {mediaFiles.map((_, i) => (
              <TouchableOpacity
                key={i}
                onPress={() => {
                  flatListRef.current?.scrollToIndex({ index: i, animated: true });
                  setCurrentIndex(i);
                }}
                style={[styles.dot, i === currentIndex ? styles.dotActive : styles.dotInactive]}
              />
            ))}
          </View>
        </>
      )}

      {/* Modal fullscreen */}
      <Modal
        visible={!!fullScreenMedia}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setFullScreenMedia(null)}
      >
        <View style={styles.fullScreenContainer}>
          {fullScreenMedia && (
            <View style={styles.fullScreenContent}>
              {getFileType(fullScreenMedia) === "video" ? (
                <VideoFullScreen url={getFileUrl(fullScreenMedia)} />
              ) : (
                <Image
                  source={{ uri: getFileUrl(fullScreenMedia) }}
                  style={styles.fullScreenMediaStyle}
                  resizeMode="contain"
                />
              )}
            </View>
          )}
          <TouchableOpacity
            style={styles.closeBtn}
            onPress={() => setFullScreenMedia(null)}
            activeOpacity={0.8}
          >
            <X size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#000",
    height: CARD_HEIGHT,
    position: "relative",
  },
  mediaItem: {
    width: SCREEN_WIDTH - 88,
    height: CARD_HEIGHT,
    position: "relative",
  },
  mediaContent: {
    width: "100%",
    height: "100%",
  },
  pauseOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.3)",
    alignItems: "center",
    justifyContent: "center",
  },
  errorBox: {
    backgroundColor: "#1e293b",
    alignItems: "center",
    justifyContent: "center",
  },
  errorText: {
    color: "#94a3b8",
    fontSize: 12,
    fontWeight: "600",
  },
  videoBadge: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: "rgba(0,0,0,0.6)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    zIndex: 2,
  },
  videoBadgeText: {
    color: "#fff",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
  },
  fixedExpandBtn: {
    position: "absolute",
    bottom: 12,
    right: 12,
    backgroundColor: "rgba(15, 23, 42, 0.8)",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    zIndex: 10,
  },
  expandBtnText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "700",
  },
  counterBadge: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "rgba(0,0,0,0.55)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    zIndex: 2,
  },
  counterText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "700",
  },
  dotsRow: {
    position: "absolute",
    bottom: 14,
    left: 14,
    flexDirection: "row",
    gap: 5,
    zIndex: 2,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
  dotActive: {
    width: 16,
    backgroundColor: "#fff",
  },
  dotInactive: {
    width: 6,
    backgroundColor: "rgba(255,255,255,0.5)",
  },
  fullScreenContainer: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
  },
  fullScreenContent: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    justifyContent: "center",
    alignItems: "center",
  },
  fullScreenMediaStyle: {
    width: "100%",
    height: "100%",
  },
  closeBtn: {
    position: "absolute",
    top: Platform.OS === "ios" ? 54 : 24,
    right: 20,
    backgroundColor: "rgba(0,0,0,0.5)",
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
    zIndex: 10,
  },
});