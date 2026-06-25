import React, { useState } from "react";
import { View, StyleSheet, Modal, TouchableOpacity, Text, Platform } from "react-native";
import { WebView } from "react-native-webview";
import { Maximize2, X } from "lucide-react-native"; // Pastikan lucide-react-native terinstal

export default function MiniMap({ latitude, longitude, style }) {
  const [isFullScreen, setIsFullScreen] = useState(false);

  if (!latitude || !longitude) return null;

  const lat = parseFloat(latitude);
  const lng = parseFloat(longitude);

  if (isNaN(lat) || isNaN(lng)) return null;

  const html = `
  <!DOCTYPE html>
  <html>
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
    <link rel="stylesheet" href="https://unpkg.com/leaflet/dist/leaflet.css" />
    <style>
      html, body, #map {
        margin: 0; padding: 0;
        width: 100%; height: 100%;
        background-color: #f8fafc;
      }
      .leaflet-control-container { display: none !important; }
    </style>
  </head>
  <body>
    <div id="map"></div>
    <script src="https://unpkg.com/leaflet/dist/leaflet.js"></script>
    <script>
      document.addEventListener("DOMContentLoaded", function() {
        const map = L.map('map', {
          zoomControl: false,
          dragging: true,
          touchZoom: true,
          scrollWheelZoom: true,
          doubleClickZoom: true,
          boxZoom: true,
          keyboard: true,
        }).setView([${lat}, ${lng}], 16);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);
        L.marker([${lat}, ${lng}]).addTo(map);
      });
    </script>
  </body>
  </html>
  `;

  return (
    <View style={[styles.container, style]}>
      {/* Peta Mini bawaan di dalam Kartu */}
      <WebView
        originWhitelist={["*"]}
        source={{ html }}
        scrollEnabled={true}
        nestedScrollEnabled={true}
        style={{ flex: 1 }}
      />

      {/* Tombol untuk memicu Full Screen */}
      <TouchableOpacity 
        style={styles.fullScreenBtn} 
        onPress={() => setIsFullScreen(true)}
        activeOpacity={0.8}
      >
        <Maximize2 size={12} color="#fff" />
        <Text style={styles.fullScreenText}>Full Screen</Text>
      </TouchableOpacity>

      {/* MODAL FULL SCREEN MAP */}
      <Modal
        visible={isFullScreen}
        animationType="fade"
        onRequestClose={() => setIsFullScreen(false)}
      >
        <View style={styles.fullScreenContainer}>
          <WebView
            originWhitelist={["*"]}
            source={{ html }}
            scrollEnabled={true}
            style={{ flex: 1 }}
          />
          
          {/* Tombol Tutup Full Screen */}
          <TouchableOpacity 
            style={styles.closeBtn} 
            onPress={() => setIsFullScreen(false)}
            activeOpacity={0.8}
          >
            <X size={20} color="#1e293b" />
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 160,
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    position: "relative",
  },
  fullScreenBtn: {
    position: "absolute",
    bottom: 8,
    right: 8,
    backgroundColor: "rgba(15, 23, 42, 0.75)",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  fullScreenText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "700",
  },
  fullScreenContainer: {
    flex: 1,
    backgroundColor: "#fff",
  },
  closeBtn: {
    position: "absolute",
    top: Platform.OS === "ios" ? 50 : 20,
    right: 20,
    backgroundColor: "#fff",
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
});