"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface TilokMapPickerProps {
  latitude: number;
  longitude: number;
  radius: number;
  onChange: (lat: number, lng: number) => void;
  height?: string;
}

export default function TilokMapPicker({
  latitude,
  longitude,
  radius,
  onChange,
  height = "h-[360px]",
}: TilokMapPickerProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const circleRef = useRef<L.Circle | null>(null);
  const centerDotRef = useRef<L.CircleMarker | null>(null);

  // SVG Pin Presisi: Needle Tip Berada Tepat di (16px, 42px)
  const createPinIcon = () => {
    return L.divIcon({
      className: "!bg-transparent !border-0 custom-tilok-pin",
      html: `
        <div style="width: 32px; height: 42px; display: block; cursor: grab;">
          <svg width="32" height="42" viewBox="0 0 32 42" fill="none" xmlns="http://www.w3.org/2000/svg" style="filter: drop-shadow(0 4px 6px rgba(0,0,0,0.35)); display: block;">
            <!-- Badan Jarum Pin Emas -->
            <path d="M16 42C16 42 29 27 29 14.5C29 7.044 23.18 1 16 1C8.82 1 3 7.044 3 14.5C3 27 16 42 16 42Z" fill="#FACC15" stroke="#0F172A" stroke-width="2.5" stroke-linejoin="round"/>
            <!-- Titik Tengah Hitam -->
            <circle cx="16" cy="14" r="4.5" fill="#0F172A"/>
          </svg>
        </div>
      `,
      iconSize: [32, 42],
      iconAnchor: [16, 42], // Tepat di ujung lancip bawah jarum pin
    });
  };

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    // 1. Inisialisasi Peta Leaflet
    const map = L.map(mapContainerRef.current, {
      zoomControl: true,
      attributionControl: false,
    }).setView([latitude, longitude], 15);

    // 2. Google Maps Tile Layer
    L.tileLayer("https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}", {
      maxZoom: 20,
      subdomains: ["mt0", "mt1", "mt2", "mt3"],
    }).addTo(map);

    // 3. Titik Pusat Presisi (Ground Center Dot)
    const centerDot = L.circleMarker([latitude, longitude], {
      radius: 4,
      fillColor: "#0F172A",
      fillOpacity: 1,
      color: "#FFFFFF",
      weight: 2,
    }).addTo(map);

    // 4. Lingkaran Geofencing (Radius Zone)
    const circle = L.circle([latitude, longitude], {
      radius: radius,
      color: "#0F172A",
      weight: 2,
      dashArray: "5, 6",
      fillColor: "#FACC15",
      fillOpacity: 0.22,
    }).addTo(map);

    // 5. Marker Pin Draggable
    const marker = L.marker([latitude, longitude], {
      icon: createPinIcon(),
      draggable: true,
      riseOnHover: true,
    }).addTo(map);

    // Sinkronisasi Lingkaran & Titik Saat Pin Sedang Ditarik (Live Drag)
    marker.on("drag", () => {
      const pos = marker.getLatLng();
      circle.setLatLng(pos);
      centerDot.setLatLng(pos);
    });

    // Saat Pin Selesai Ditarik (Dragend)
    marker.on("dragend", (e) => {
      const pos = e.target.getLatLng();
      circle.setLatLng(pos);
      centerDot.setLatLng(pos);
      onChange(pos.lat, pos.lng);
    });

    // Saat Peta Diklik di Mana Saja (Click Anywhere)
    map.on("click", (e) => {
      const { lat, lng } = e.latlng;
      marker.setLatLng([lat, lng]);
      circle.setLatLng([lat, lng]);
      centerDot.setLatLng([lat, lng]);
      onChange(lat, lng);
    });

    mapInstanceRef.current = map;
    markerRef.current = marker;
    circleRef.current = circle;
    centerDotRef.current = centerDot;

    setTimeout(() => {
      map.invalidateSize();
    }, 250);

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update posisi saat props latitude/longitude berubah (misal dari input/pencarian)
  useEffect(() => {
    if (!mapInstanceRef.current || !markerRef.current || !circleRef.current || !centerDotRef.current) return;

    const currentPos = markerRef.current.getLatLng();
    if (
      Math.abs(currentPos.lat - latitude) > 0.00001 ||
      Math.abs(currentPos.lng - longitude) > 0.00001
    ) {
      markerRef.current.setLatLng([latitude, longitude]);
      circleRef.current.setLatLng([latitude, longitude]);
      centerDotRef.current.setLatLng([latitude, longitude]);
      mapInstanceRef.current.flyTo([latitude, longitude], 16, { duration: 0.8 });
    }
  }, [latitude, longitude]);

  // Update radius lingkaran saat slider berubah
  useEffect(() => {
    if (circleRef.current) {
      circleRef.current.setRadius(radius);
    }
  }, [radius]);

  return (
    <div className={`relative w-full ${height} rounded-2xl overflow-hidden border border-slate-200 shadow-inner`}>
      <div ref={mapContainerRef} className="w-full h-full" />
      {/* Floating instruction pill */}
      <div className="absolute bottom-3 left-3 right-3 z-[1000] pointer-events-none flex justify-center">
        <div className="bg-[#0F172A]/85 backdrop-blur-xs text-white text-[11px] font-semibold px-3 py-1.5 rounded-full shadow-md flex items-center gap-1.5">
          <span>📍</span>
          <span>Ujung jarum pin adalah titik pusat lingkaran geofencing</span>
        </div>
      </div>
    </div>
  );
}
