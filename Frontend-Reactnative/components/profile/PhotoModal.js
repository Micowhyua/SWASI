import React from "react";
import { View, Text, Alert, Platform, StyleSheet } from "react-native";
import axios from "axios";
import * as ImagePicker from "expo-image-picker";
import ModalWrapper from "./ModalWrapper";
import Avatar from "./Avatar";
import PrimaryButton from "./PrimaryButton";
import StatusBanner from "./StatusBanner";
import { API, authHeader, fixPhotoUrl, useAsyncAction } from "./config";

export default function PhotoModal({ visible, onClose, user, token, onUpdated }) {
  const { loading, error, run } = useAsyncAction();

  const pickAndUpload = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Izin Diperlukan", "Berikan izin akses galeri untuk melanjutkan.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaType
        ? ImagePicker.MediaType.Images
        : ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (result.canceled || !result.assets?.length) return;

    const asset = result.assets[0];
    const uriParts = asset.uri.split(".");
    const ext = uriParts[uriParts.length - 1]?.toLowerCase() ?? "jpg";
    const mimeMap = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp" };
    const mimeType = asset.mimeType ?? mimeMap[ext] ?? "image/jpeg";
    const fileName = asset.fileName ?? `photo_${Date.now()}.${ext}`;

    const formData = new FormData();
    formData.append("photo", {
      uri: Platform.OS === "android" ? asset.uri : asset.uri.replace("file://", ""),
      type: mimeType,
      name: fileName,
    });

    await run(async () => {
      const { data } = await axios.post(`${API}/api/profile/photo`, formData, {
        headers: { ...authHeader(token), "Content-Type": "multipart/form-data", Accept: "application/json" },
        transformRequest: (d) => d,
      });
      onUpdated({ photo_url: fixPhotoUrl(data.photo_url, true) });
      onClose();
    });
  };

  const remove = () =>
    run(async () => {
      await axios.delete(`${API}/api/profile/photo`, { headers: authHeader(token) });
      onUpdated({ photo_url: null });
      onClose();
    });

  return (
    <ModalWrapper visible={visible} onClose={onClose} title="Foto Profil">
      <View style={styles.body}>
        <StatusBanner error={error} />
        <View style={styles.center}>
          <Avatar user={user} size="lg" />
          <Text style={styles.hint}>Format: JPG, PNG, atau WebP (Maks. 3 MB)</Text>
        </View>
        <PrimaryButton loading={loading} onPress={pickAndUpload}>📷  Pilih Foto Baru</PrimaryButton>
        {user?.photo_url && (
          <View style={{ marginTop: 10 }}>
            <PrimaryButton loading={loading} variant="danger" onPress={remove}>🗑  Hapus Foto</PrimaryButton>
          </View>
        )}
      </View>
    </ModalWrapper>
  );
}

const styles = StyleSheet.create({
  body:   { paddingHorizontal: 20, paddingTop: 16 },
  center: { alignItems: "center", marginBottom: 20, gap: 10 },
  hint:   { fontSize: 12, color: "#94a3b8", textAlign: "center" },
});