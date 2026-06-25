// screens/CreateReportScreen.js
import React, { useState, useCallback, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  StyleSheet,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { ChevronLeft } from "lucide-react-native";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { BASE_URL } from "../../socket/api";

// ─── Components ───────────────────────────────────────────────────────────────
import MediaSection      from "../../components/create/Mediasection";
import MediaPickerModal  from "../../components/create/Mediapickermodal";
import CategorySection   from "../../components/create/Categorysection";
import PrioritySection   from "../../components/create/Prioritysection";
import LocationSection   from "../../components/create/Locationsection";
import AnonToggle        from "../../components/create/anontoggle";
import SubmitSection     from "../../components/create/Submitsection";

// ─── Config ───────────────────────────────────────────────────────────────────
import {
  PRIORITY_CONFIG,
  DEFAULT_COORDS,
  MEDIA_IMAGES,
  MEDIA_VIDEOS,
} from "../../components/create/config";

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function CreateReportScreen() {
  const navigation = useNavigation();
  const scrollRef  = useRef(null);

  const [loading,         setLoading]         = useState(false);
  const [mediaFiles,      setMediaFiles]       = useState([]);
  const [suggestions,     setSuggestions]      = useState([]);
  const [addressInput,    setAddressInput]     = useState("");
  const [showSuggestions, setShowSuggestions]  = useState(false);
  const [showMediaPicker, setShowMediaPicker]  = useState(false);
  const [coordsReady,     setCoordsReady]      = useState(false);

  const [form, setForm] = useState({
    title:        "",
    description:  "",
    category:     "lingkungan",
    priority:     "low",
    location:     "",
    is_anonymous: false,
    coordinates:  DEFAULT_COORDS,
  });

  // ── GPS on mount ────────────────────────────────────────────────────────────
  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") { setCoordsReady(true); return; }
        const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        const { latitude, longitude } = loc.coords;
        setForm((p) => ({ ...p, coordinates: { lat: latitude, lng: longitude } }));
        await fetchAddress(latitude, longitude);
      } catch {
        // GPS gagal → pakai default
      } finally {
        setCoordsReady(true);
      }
    })();
  }, []);

  // ── Address search debounce ─────────────────────────────────────────────────
  useEffect(() => {
    if (addressInput.length < 3 || !showSuggestions) { setSuggestions([]); return; }
    const t = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(addressInput)}&limit=5&countrycodes=id&accept-language=id`,
          { headers: { "User-Agent": "LaporApp/1.0" } }
        );
        setSuggestions(await res.json());
      } catch {}
    }, 500);
    return () => clearTimeout(t);
  }, [addressInput, showSuggestions]);

  // ── Reverse geocode ─────────────────────────────────────────────────────────
  const fetchAddress = async (lat, lng) => {
    try {
      const res  = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=id`,
        { headers: { "User-Agent": "LaporApp/1.0" } }
      );
      const data = await res.json();
      if (data?.display_name) {
        setForm((p) => ({ ...p, location: data.display_name }));
        setAddressInput(data.display_name);
      }
    } catch {}
  };

  // ── Media helpers ───────────────────────────────────────────────────────────
  const appendMedia = (assets = []) => {
    if (!assets?.length) return;
    setMediaFiles((prev) => {
      const remaining = 5 - prev.length;
      return [...prev, ...assets.slice(0, remaining)];
    });
  };

  const removeMedia = (index) => setMediaFiles((prev) => prev.filter((_, i) => i !== index));

  // ✅ FIX: Tambah setTimeout 350ms agar modal fully dismissed sebelum galeri dibuka
  const pickFromGallery = () => {
    setShowMediaPicker(false);

    if (mediaFiles.length >= 5) {
      Alert.alert("Batas Media", "Maksimal 5 file media.");
      return;
    }

    setTimeout(async () => {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (status !== "granted") {
        Alert.alert(
          "Izin Diperlukan",
          "Izin akses galeri diperlukan. Aktifkan di Pengaturan > Aplikasi.",
        );
        return;
      }

      try {
        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images", "videos"], // ✅ format SDK 50+ / SDK 54
          allowsMultipleSelection: true,
          quality: 0.85,
          selectionLimit: 5 - mediaFiles.length,
          videoMaxDuration: 60,
        });

        if (!result.canceled && result.assets?.length) {
          appendMedia(result.assets);
        }
      } catch (e) {
        Alert.alert("Galeri Error", e.message ?? "Tidak dapat membuka galeri.");
      }
    }, 350); // ✅ sama seperti pickFromCamera — tunggu modal dismiss dulu
  };

  const takePhoto = async () => {
    if (mediaFiles.length >= 5) { Alert.alert("Batas Media", "Maksimal 5 file media."); return; }
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") { Alert.alert("Izin Diperlukan", "Izin akses kamera diperlukan."); return; }
    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: MEDIA_IMAGES,
        quality: 0.85,
        allowsEditing: false,
      });
      if (!result.canceled) appendMedia(result.assets);
    } catch (e) {
      Alert.alert("Kamera Error", e.message ?? "Tidak dapat membuka kamera.");
    }
  };

  const takeVideo = async () => {
    if (mediaFiles.length >= 5) { Alert.alert("Batas Media", "Maksimal 5 file media."); return; }
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") { Alert.alert("Izin Diperlukan", "Izin akses kamera diperlukan."); return; }
    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: MEDIA_VIDEOS,
        videoMaxDuration: 60,
        quality: 0.85,
      });
      if (!result.canceled) appendMedia(result.assets);
    } catch (e) {
      Alert.alert("Kamera Error", e.message ?? "Tidak dapat merekam video.");
    }
  };

  const pickFromCamera = () => {
    setShowMediaPicker(false);
    setTimeout(() => {
      Alert.alert("Ambil Media", "Pilih jenis media dari kamera:", [
        { text: "📷 Foto",  onPress: takePhoto },
        { text: "🎥 Video", onPress: takeVideo },
        { text: "Batal",    style: "cancel" },
      ]);
    }, 350);
  };

  // ── Map callbacks ───────────────────────────────────────────────────────────
  const handleMapClick = useCallback((lat, lng) => {
    setForm((p) => ({ ...p, coordinates: { lat, lng } }));
    fetchAddress(lat, lng);
  }, []);

  const handleMarkerDragEnd = useCallback((lat, lng) => {
    setForm((p) => ({ ...p, coordinates: { lat, lng } }));
    fetchAddress(lat, lng);
  }, []);

  const selectSuggestion = (item) => {
    const lat = parseFloat(item.lat);
    const lng = parseFloat(item.lon);
    setForm((p) => ({ ...p, coordinates: { lat, lng }, location: item.display_name }));
    setAddressInput(item.display_name);
    setSuggestions([]);
    setShowSuggestions(false);
  };

  // ── Submit ──────────────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    if (!form.title.trim())       { Alert.alert("Validasi", "Judul laporan harus diisi."); return; }
    if (!form.description.trim()) { Alert.alert("Validasi", "Detail kejadian harus diisi."); return; }

    setLoading(true);
    try {
      const token = await AsyncStorage.getItem("token");
      if (!token) { Alert.alert("Sesi Berakhir", "Silakan login kembali."); navigation.replace("Login"); return; }

      const formData = new FormData();
      formData.append("title",        form.title.trim());
      formData.append("description",  form.description.trim());
      formData.append("category",     form.category);
      formData.append("priority",     form.priority);
      formData.append("location",     form.location);
      formData.append("is_anonymous", form.is_anonymous ? "1" : "0");
      formData.append("latitude",     String(form.coordinates.lat));
      formData.append("longitude",    String(form.coordinates.lng));
      formData.append("visibility",   "public");

      mediaFiles.forEach((file, i) => {
        const uri      = file.uri;
        const filename = uri.split("/").pop() || `media_${i}`;
        const ext      = (filename.split(".").pop() ?? "jpg").toLowerCase();
        const isVideo  = file.type === "video" || ext === "mp4" || ext === "mov";
        const mimeType = isVideo
          ? ext === "mov" ? "video/quicktime" : "video/mp4"
          : ext === "jpg" || ext === "jpeg" ? "image/jpeg" : `image/${ext}`;

        formData.append("media", {
          uri: Platform.OS === "android" ? uri : uri.replace("file://", ""),
          name: filename,
          type: mimeType,
        });
      });

      const res  = await fetch(`${BASE_URL}/api/reports`, {
        method:  "POST",
        headers: { Authorization: `Bearer ${token}` },
        body:    formData,
      });
      const json = await res.json().catch(() => ({}));

      if (res.ok) {
        Alert.alert("Sukses! 🎉", "Laporan berhasil dikirim.", [
          { text: "OK", onPress: () => navigation.goBack() },
        ]);
      } else {
        Alert.alert("Gagal Mengirim", json.message || `Server error (${res.status})`);
      }
    } catch (e) {
      Alert.alert("Error Koneksi", e.message ?? "Periksa koneksi internet Anda.");
    } finally {
      setLoading(false);
    }
  };

  const priorityCfg = PRIORITY_CONFIG[form.priority];

  // ─── Render ─────────────────────────────────────────────────────────────────
  return (
    <>
      <MediaPickerModal
        visible={showMediaPicker}
        remaining={5 - mediaFiles.length}
        onCamera={pickFromCamera}
        onGallery={pickFromGallery}
        onClose={() => setShowMediaPicker(false)}
      />

      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
      >
        {/* Header */}
        <View style={styles.topBar}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <ChevronLeft size={20} color="#1e293b" />
          </TouchableOpacity>
          <View style={styles.topBarCenter}>
            <Text style={styles.topTitle}>Buat Laporan Baru</Text>
            <Text style={styles.topSub}>Laporkan masalah di sekitar Anda</Text>
          </View>
          <View style={[styles.priorityPill, { backgroundColor: priorityCfg.bgColor }]}>
            <Text style={[styles.priorityPillText, { color: priorityCfg.textColor }]}>
              {priorityCfg.emoji} {priorityCfg.label}
            </Text>
          </View>
        </View>

        <ScrollView
          ref={scrollRef}
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          onScrollBeginDrag={() => setShowSuggestions(false)}
        >
          {/* Bukti Media */}
          <MediaSection
            mediaFiles={mediaFiles}
            onAdd={() => setShowMediaPicker(true)}
            onRemove={removeMedia}
          />

          {/* Judul */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>📝 Judul Laporan</Text>
            <TextInput
              style={styles.titleInput}
              placeholder="Apa yang ingin Anda laporkan?"
              placeholderTextColor="#cbd5e1"
              value={form.title}
              onChangeText={(t) => setForm((p) => ({ ...p, title: t }))}
              returnKeyType="next"
              maxLength={100}
            />
          </View>

          {/* Kategori */}
          <CategorySection
            value={form.category}
            onChange={(v) => setForm((p) => ({ ...p, category: v }))}
          />

          {/* Prioritas */}
          <PrioritySection
            value={form.priority}
            onChange={(v) => setForm((p) => ({ ...p, priority: v }))}
          />

          {/* Deskripsi */}
          <View style={styles.section}>
            <View style={styles.descHeader}>
              <Text style={styles.sectionLabel}>📄 Detail Kejadian</Text>
              <Text style={[styles.charCount, form.description.length > 450 && { color: "#ef4444" }]}>
                {form.description.length}/500
              </Text>
            </View>
            <TextInput
              style={styles.descInput}
              multiline
              numberOfLines={5}
              placeholder="Ceritakan secara detail kronologi kejadian..."
              placeholderTextColor="#94a3b8"
              value={form.description}
              maxLength={500}
              onChangeText={(t) => setForm((p) => ({ ...p, description: t }))}
              textAlignVertical="top"
            />
          </View>

          {/* Lokasi */}
          <LocationSection
            addressInput={addressInput}
            onAddressChange={(t) => { setAddressInput(t); setShowSuggestions(true); }}
            suggestions={suggestions}
            showSuggestions={showSuggestions}
            onSelectSuggestion={selectSuggestion}
            onClearAddress={() => { setAddressInput(""); setSuggestions([]); setShowSuggestions(false); }}
            coordsReady={coordsReady}
            coordinates={form.coordinates}
            location={form.location}
            onMapClick={handleMapClick}
            onMarkerDragEnd={handleMarkerDragEnd}
          />

          {/* Anonim */}
          <AnonToggle
            value={form.is_anonymous}
            onChange={(v) => setForm((p) => ({ ...p, is_anonymous: v }))}
          />

          {/* Submit + badges */}
          <SubmitSection loading={loading} onSubmit={handleSubmit} />
        </ScrollView>
      </KeyboardAvoidingView>
    </>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc" },

  topBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingTop: Platform.OS === "ios" ? 56 : 18,
    paddingBottom: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  backBtn:         { width: 36, height: 36, borderRadius: 10, backgroundColor: "#f1f5f9", alignItems: "center", justifyContent: "center", marginRight: 10 },
  topBarCenter:    { flex: 1 },
  topTitle:        { fontSize: 14, fontWeight: "800", color: "#1e293b" },
  topSub:          { fontSize: 10, color: "#94a3b8", fontWeight: "500", marginTop: 1 },
  priorityPill:    { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, marginLeft: 8 },
  priorityPillText:{ fontSize: 10, fontWeight: "800" },

  scroll:        { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 48 },

  section:      { backgroundColor: "#fff", borderRadius: 20, padding: 16, borderWidth: 1, borderColor: "#f1f5f9", marginBottom: 14 },
  sectionLabel: { fontSize: 11, fontWeight: "800", color: "#475569", textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 10 },
  titleInput:   { fontSize: 18, fontWeight: "800", color: "#1e293b", borderBottomWidth: 2, borderBottomColor: "#e0e7ff", paddingBottom: 8, paddingTop: 2 },
  descHeader:   { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  charCount:    { fontSize: 10, color: "#94a3b8", fontWeight: "600" },
  descInput:    { backgroundColor: "#f8fafc", borderRadius: 14, padding: 14, fontSize: 13, color: "#1e293b", lineHeight: 20, borderWidth: 1, borderColor: "#e2e8f0", minHeight: 110 },
});