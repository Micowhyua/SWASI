// ─── components/create/MediaThumb.jsx ────────────────────────────────────────
import React from "react";
import { View, Image, TouchableOpacity, StyleSheet } from "react-native";
import { Trash2, Film } from "lucide-react-native";
import { VideoView, useVideoPlayer } from "expo-video";

export default function MediaThumb({ file, index, onRemove }) {
  const isVideo =
    file.type === "video" ||
    file.uri?.endsWith(".mp4") ||
    file.uri?.endsWith(".mov");

  const player = useVideoPlayer(isVideo ? file.uri : null, (p) => {
    p.loop  = true;
    p.muted = true;
    p.play();
  });

  return (
    <View style={styles.thumb}>
      {isVideo ? (
        <VideoView
          player={player}
          style={styles.img}
          contentFit="cover"
          nativeControls={false}
        />
      ) : (
        <Image source={{ uri: file.uri }} style={styles.img} />
      )}

      {isVideo && (
        <View style={styles.videoBadge}>
          <Film size={10} color="#fff" />
        </View>
      )}

      <TouchableOpacity
        style={styles.removeBtn}
        onPress={() => onRemove(index)}
        hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
      >
        <Trash2 size={11} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  thumb: {
    width: 80,
    height: 80,
    borderRadius: 12,
    overflow: "hidden",
    marginRight: 8,
  },
  img: { width: "100%", height: "100%" },
  videoBadge: {
    position: "absolute",
    bottom: 4,
    left: 4,
    backgroundColor: "rgba(0,0,0,0.55)",
    borderRadius: 6,
    padding: 3,
  },
  removeBtn: {
    position: "absolute",
    top: 4,
    right: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#ef4444",
    alignItems: "center",
    justifyContent: "center",
  },
});