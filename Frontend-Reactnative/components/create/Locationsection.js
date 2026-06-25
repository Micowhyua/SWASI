// ─── components/create/LocationSection.jsx ───────────────────────────────────
import React from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { Search, MapPin, X } from "lucide-react-native";
import FormMap from "../Formmap"; // sesuaikan path jika berbeda

export default function LocationSection({
  addressInput,
  onAddressChange,
  suggestions,
  showSuggestions,
  onSelectSuggestion,
  onClearAddress,
  coordsReady,
  coordinates,
  location,
  onMapClick,
  onMarkerDragEnd,
}) {
  return (
    <View style={styles.section}>
      <Text style={styles.label}>📍 Lokasi Kejadian</Text>

      {/* Search bar */}
      <View style={styles.searchBar}>
        <Search size={14} color="#94a3b8" />
        <TextInput
          style={styles.searchInput}
          value={addressInput}
          onChangeText={onAddressChange}
          placeholder="Cari nama jalan atau wilayah..."
          placeholderTextColor="#94a3b8"
          returnKeyType="search"
        />
        {addressInput.length > 0 && (
          <TouchableOpacity
            onPress={onClearAddress}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <X size={14} color="#94a3b8" />
          </TouchableOpacity>
        )}
      </View>

      {/* Suggestions */}
      {showSuggestions && suggestions.length > 0 && (
        <View style={styles.suggestionList}>
          {suggestions.map((item, i) => (
            <TouchableOpacity
              key={i}
              style={[styles.suggestionItem, i === suggestions.length - 1 && { borderBottomWidth: 0 }]}
              onPress={() => onSelectSuggestion(item)}
            >
              <MapPin size={11} color="#94a3b8" />
              <Text style={styles.suggestionText} numberOfLines={2}>
                {item.display_name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Map */}
      <View style={styles.mapWrapper}>
        {coordsReady ? (
          <FormMap
            coordinates={coordinates}
            onMapClick={onMapClick}
            onMarkerDragEnd={onMarkerDragEnd}
          />
        ) : (
          <View style={styles.mapPlaceholder}>
            <ActivityIndicator color="#4f46e5" />
            <Text style={styles.mapPlaceholderText}>Memuat lokasi GPS...</Text>
          </View>
        )}
      </View>

      {/* Alamat terpilih */}
      <View style={styles.locationDisplay}>
        <MapPin size={13} color="#4f46e5" />
        <Text style={styles.locationText} numberOfLines={3}>
          {location || "Klik peta atau gunakan pencarian di atas..."}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section:         { backgroundColor: "#fff", borderRadius: 20, padding: 16, borderWidth: 1, borderColor: "#f1f5f9", marginBottom: 14 },
  label:           { fontSize: 11, fontWeight: "800", color: "#475569", textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 10 },
  searchBar:       { flexDirection: "row", alignItems: "center", backgroundColor: "#f8fafc", borderRadius: 12, paddingHorizontal: 12, borderWidth: 1, borderColor: "#e2e8f0", marginBottom: 10, height: 40 },
  searchInput:     { flex: 1, fontSize: 13, color: "#1e293b", marginLeft: 8, paddingVertical: 0 },
  suggestionList:  { backgroundColor: "#fff", borderRadius: 12, borderWidth: 1, borderColor: "#e2e8f0", marginBottom: 10, maxHeight: 150, overflow: "hidden" },
  suggestionItem:  { flexDirection: "row", alignItems: "center", padding: 12, borderBottomWidth: 1, borderBottomColor: "#f1f5f9" },
  suggestionText:  { fontSize: 12, color: "#334155", marginLeft: 8, flex: 1 },
  mapWrapper:      { height: 200, borderRadius: 14, overflow: "hidden", marginBottom: 10, borderWidth: 1, borderColor: "#e2e8f0" },
  mapPlaceholder:  { flex: 1, backgroundColor: "#f1f5f9", alignItems: "center", justifyContent: "center" },
  mapPlaceholderText: { fontSize: 11, color: "#64748b", marginTop: 8 },
  locationDisplay: { flexDirection: "row", alignItems: "flex-start", backgroundColor: "#f0fdf4", padding: 12, borderRadius: 12, borderWidth: 1, borderColor: "#bbf7d0" },
  locationText:    { fontSize: 12, color: "#166534", marginLeft: 6, flex: 1, lineHeight: 18 },
});