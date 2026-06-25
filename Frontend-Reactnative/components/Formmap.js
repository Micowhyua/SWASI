// components/FormMap.js
import React from "react";
import { View, StyleSheet } from "react-native";
import { WebView } from "react-native-webview";

export default function FormMap({
  coordinates,
  onMapClick,
  onMarkerDragEnd,
}) {
  const html = `
  <!DOCTYPE html>
  <html>
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link
      rel="stylesheet"
      href="https://unpkg.com/leaflet/dist/leaflet.css"
    />
    <style>
      html, body, #map {
        margin: 0;
        padding: 0;
        width: 100%;
        height: 100%;
      }
    </style>
  </head>
  <body>
    <div id="map"></div>

    <script src="https://unpkg.com/leaflet/dist/leaflet.js"></script>

    <script>
      const map = L.map('map').setView(
        [${coordinates.lat}, ${coordinates.lng}],
        15
      );

      L.tileLayer(
        'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        {
          attribution: '© OpenStreetMap'
        }
      ).addTo(map);

      const marker = L.marker(
        [${coordinates.lat}, ${coordinates.lng}],
        {
          draggable: true
        }
      ).addTo(map);

      map.on('click', function(e) {
        const { lat, lng } = e.latlng;

        marker.setLatLng([lat, lng]);

        window.ReactNativeWebView.postMessage(
          JSON.stringify({
            type: 'mapClick',
            lat,
            lng
          })
        );
      });

      marker.on('dragend', function(e) {
        const pos = marker.getLatLng();

        window.ReactNativeWebView.postMessage(
          JSON.stringify({
            type: 'dragEnd',
            lat: pos.lat,
            lng: pos.lng
          })
        );
      });
    </script>
  </body>
  </html>
  `;

  const handleMessage = (event) => {
    const data = JSON.parse(event.nativeEvent.data);

    if (data.type === "mapClick") {
      onMapClick?.(data.lat, data.lng);
    }

    if (data.type === "dragEnd") {
      onMarkerDragEnd?.(data.lat, data.lng);
    }
  };

  return (
    <View style={styles.container}>
      <WebView
        originWhitelist={["*"]}
        source={{ html }}
        onMessage={handleMessage}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 220,
    borderRadius: 16,
    overflow: "hidden",
  },
});