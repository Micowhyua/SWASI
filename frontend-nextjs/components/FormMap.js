"use client";
import { useEffect, useRef, useMemo, useState } from "react";
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// FIX: Bug icon Leaflet yang default-nya pecah/hilang di Next.js
if (typeof window !== "undefined") {
  delete L.Icon.Default.prototype._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
    iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
    shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
  });
}

// Sub-komponen untuk menggerakkan kamera peta otomatis
function ChangeMapCenter({ coordinates }) {
  const map = useMap();
  useEffect(() => {
    if (coordinates?.lat && coordinates?.lng) {
      // Menggunakan flyTo agar transisinya halus, atau panTo jika ingin instan
      map.flyTo([coordinates.lat, coordinates.lng], map.getZoom());
    }
  }, [coordinates, map]);
  return null;
}

// Sub-komponen untuk mendeteksi klik pada peta
function MapClickHandler({ onMapClick }) {
  useMapEvents({
    click(e) {
      if (onMapClick) {
        onMapClick(e.latlng.lat, e.latlng.lng);
      }
    },
  });
  return null;
}

export default function FormMap({ coordinates, onMapClick, onMarkerDragEnd }) {
  const markerRef = useRef(null);
  const [isMounted, setIsMounted] = useState(false);

  // Jalankan guard untuk memastikan komponen hanya aktif setelah masuk ke browser client
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Handler memoized untuk performa saat marker di-drag
  const eventHandlers = useMemo(
    () => ({
      dragend() {
        const marker = markerRef.current;
        if (marker != null && onMarkerDragEnd) {
          const latLng = marker.getLatLng();
          onMarkerDragEnd(latLng.lat, latLng.lng);
        }
      },
    }),
    [onMarkerDragEnd]
  );

  // Berikan fallback tampilan loading statis selama proses SSR di server
  if (!isMounted || !coordinates?.lat || !coordinates?.lng) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-slate-100 rounded-lg min-h-[300px]">
        <span className="text-sm text-slate-500 font-medium animate-pulse">
          Memuat sistem peta...
        </span>
      </div>
    );
  }

  return (
    <MapContainer
      center={[coordinates.lat, coordinates.lng]}
      zoom={15}
      zoomControl={true}
      style={{ width: "100%", height: "100%", zIndex: 1 }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <ChangeMapCenter coordinates={coordinates} />
      <MapClickHandler onMapClick={onMapClick} />
      <Marker
        position={[coordinates.lat, coordinates.lng]}
        draggable={true}
        eventHandlers={eventHandlers}
        ref={markerRef}
      />
    </MapContainer>
  );
}