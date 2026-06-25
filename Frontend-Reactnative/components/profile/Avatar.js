import React from "react";
import { View, Text, Image, TouchableOpacity, StyleSheet } from "react-native";
import { fixPhotoUrl, C } from "./config";

export default function Avatar({ user, size = "lg", onPress }) {
  const dim      = size === "sm" ? 40 : 88;
  const fontSize = size === "sm" ? 16 : 32;
  const initials = user?.name?.charAt(0).toUpperCase() ?? "?";
  const photoUri = fixPhotoUrl(user?.photo_url, true);

  return (
    <TouchableOpacity onPress={onPress} disabled={!onPress} activeOpacity={0.8}>
      <View style={[styles.container, { width: dim, height: dim, borderRadius: dim * 0.22 }]}>
        {photoUri ? (
          <Image
            key={photoUri}
            source={{ uri: photoUri }}
            style={{ width: dim, height: dim, borderRadius: dim * 0.22 }}
            onError={() => {}}
          />
        ) : (
          <View style={[styles.gradient, { width: dim, height: dim, borderRadius: dim * 0.22 }]}>
            <Text style={[styles.initial, { fontSize }]}>{initials}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { overflow: "hidden", backgroundColor: C.slate100 },
  gradient:  { justifyContent: "center", alignItems: "center", backgroundColor: C.blue600 },
  initial:   { color: "#fff", fontWeight: "800" },
});