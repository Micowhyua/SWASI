"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// FIX: Bug icon Leaflet di Next.js
if (typeof window !== "undefined") {
  delete L.Icon.Default.prototype._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
    iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
    shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
  });
}

// Komponen internal untuk mengatur ulang fokus kamera peta
function RecenterMap({ lat, lng }) {
  const map = useMap();
  useEffect(() => {
    if (lat && lng) {
      map.setView([lat, lng], 14); // Menggunakan zoom 14 agar sebaran titik terlihat lebih ideal
    }
  }, [lat, lng, map]);
  return null;
}

/**
 * LeafletMiniMap — Komponen peta adaptif (Mendukung Single Koordinat maupun Array Laporan)
 */
export default function LeafletMiniMap({ latitude, longitude, reports = [], interactive = true }) {
  
  // 1. Normalisasi Data: Deteksi apakah input berupa array reports atau koordinat tunggal
  const validReports = reports.filter(r => r && r.latitude && r.longitude);
  
  let centerLat = parseFloat(latitude);
  let centerLng = parseFloat(longitude);

  // Jika dikirim dalam bentuk array `reports` (seperti dari modal dashboard)
  if (validReports.length > 0) {
    centerLat = parseFloat(validReports[0].latitude);
    centerLng = parseFloat(validReports[0].longitude);
  }

  // Fallback / Proteksi jika seluruh koordinat kosong agar peta tidak crash
  if (isNaN(centerLat) || isNaN(centerLng)) {
    // Default koordinat (contoh: Jakarta Tengah / Pusat Indonesia jika data kosong)
    centerLat = -6.2088;
    centerLng = 106.8456;
  }

  return (
    <MapContainer
      key={`minimap-${centerLat}-${centerLng}-${validReports.length}`}
      center={[centerLat, centerLng]}
      zoom={14}
      zoomControl={interactive}
      dragging={interactive}
      scrollWheelZoom={interactive}
      doubleClickZoom={interactive}
      touchZoom={interactive}
      keyboard={interactive}
      attributionControl={interactive}
      style={{ width: "100%", height: "240px", minHeight: "240px" }} // Menentukan tinggi aman untuk container peta
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      
      {/* Pengatur posisi kamera otomatis */}
      <RecenterMap lat={centerLat} lng={centerLng} />

      {/* RENDER KONDISIONAL MARKER */}
      {validReports.length > 0 ? (
        // Kasus A: Jika menggunakan properti array `reports`, petakan semua marker laporan
        validReports.map((report) => (
          <Marker 
            key={`marker-${report.id}`} 
            position={[parseFloat(report.latitude), parseFloat(report.longitude)]} 
          />
        ))
      ) : (
        // Kasus B: Jika hanya menggunakan properti single `latitude` & `longitude` tunggal
        !isNaN(parseFloat(latitude)) && !isNaN(parseFloat(longitude)) && (
          <Marker position={[parseFloat(latitude), parseFloat(longitude)]} />
        )
      )}
    </MapContainer>
  );
}