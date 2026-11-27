"use client";

/**
 * ============================================================================
 * [SKRIPSI - BAB 3 & 4] MINI PETA JEJAK RUTE PATROLI (MINI ROUTE MAP)
 * ============================================================================
 * Menampilkan garis jejak pergerakan GPS (polyline) dan penanda lokasi tilok/laporan
 * personil pada tanggal penugasan terpilih menggunakan Leaflet.js.
 */

import React, { useEffect, useRef } from "react";
import L from "leaflet";
import { TimelineEvent } from "@/lib/reports/reportAuditServices";

interface MiniRouteMapProps {
  routeCoordinates: [number, number][];
  timeline: TimelineEvent[];
  selectedEventId?: string | null;
  onSelectEvent?: (eventId: string) => void;
}

export default function MiniRouteMap({
  routeCoordinates,
  timeline,
  selectedEventId,
  onSelectEvent,
}: MiniRouteMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const polylineRef = useRef<L.Polyline | null>(null);
  const markersRef = useRef<{ [key: string]: L.Marker | L.CircleMarker }>({});

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const defaultCenter: [number, number] =
        routeCoordinates.length > 0
          ? [routeCoordinates[0][0], routeCoordinates[0][1]]
          : [-6.3340, 108.3270];
      const map = L.map(mapContainerRef.current, {
        zoomControl: false,
        attributionControl: false,
      }).setView(defaultCenter, 14);

      // Google Maps Tile (Tanpa API Key)
      L.tileLayer("https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}", {
        maxZoom: 20,
        subdomains: ["mt0", "mt1", "mt2", "mt3"],
      }).addTo(map);

      L.control.zoom({ position: "topright" }).addTo(map);
      mapInstanceRef.current = map;
    }

    const map = mapInstanceRef.current;

    // Bersihkan marker lama
    Object.values(markersRef.current).forEach((m) => m.remove());
    markersRef.current = {};

    if (polylineRef.current) {
      polylineRef.current.remove();
      polylineRef.current = null;
    }

    if (routeCoordinates && routeCoordinates.length > 0) {
      // 1. Gambar Polyline Jejak Rute Patroli
      polylineRef.current = L.polyline(routeCoordinates, {
        color: "#0F172A",
        weight: 4,
        opacity: 0.85,
        dashArray: "6, 6",
      }).addTo(map);

      // Polyline glow emas di bawahnya
      L.polyline(routeCoordinates, {
        color: "#FACC15",
        weight: 7,
        opacity: 0.45,
      }).addTo(map);

      // Fit bounds agar seluruh rute tampak
      map.fitBounds(polylineRef.current.getBounds(), { padding: [30, 30] });
    }

    // 2. Render Pin Marker Timeline Events
    timeline.forEach((ev) => {
      let fillColor = "#3B82F6";
      let radius = 7;
      let label = "📍";

      if (ev.type === "checkin") {
        fillColor = "#10B981"; // Emerald
        radius = 9;
        label = "🟢";
      } else if (ev.type === "incident") {
        fillColor = "#F43F5E"; // Rose
        radius = 9;
        label = "📸";
      } else if (ev.type === "checkout") {
        fillColor = "#0F172A";
        radius = 9;
        label = "🏁";
      }

      const marker = L.circleMarker(ev.coordinates, {
        radius,
        fillColor,
        color: "#FFFFFF",
        weight: 2.5,
        fillOpacity: 1,
      }).addTo(map);

      marker.bindPopup(`
        <div style="font-family: sans-serif; font-size: 11px; line-height: 1.4; color: #0F172A; min-width: 170px;">
          <div style="font-weight: 800; font-size: 12px; margin-bottom: 2px;">${label} ${ev.title}</div>
          <div style="color: #64748B; font-weight: 600; margin-bottom: 4px;">🕒 ${ev.time} • ${ev.locationName}</div>
          <div style="color: #334155; font-size: 10px; background: #F8FAFC; padding: 4px 6px; border-radius: 6px; border: 1px solid #E2E8F0;">
            ${ev.description.slice(0, 100)}...
          </div>
        </div>
      `);

      marker.on("click", () => {
        if (onSelectEvent) onSelectEvent(ev.id);
      });

      markersRef.current[ev.id] = marker;
    });

  }, [routeCoordinates, timeline]);

  // Efek zoom ke event yang dipilih
  useEffect(() => {
    if (!mapInstanceRef.current || !selectedEventId) return;
    const targetEvent = timeline.find((e) => e.id === selectedEventId);
    if (targetEvent) {
      mapInstanceRef.current.flyTo(targetEvent.coordinates, 16, { duration: 0.8 });
      const marker = markersRef.current[selectedEventId];
      if (marker && "openPopup" in marker) {
        marker.openPopup();
      }
    }
  }, [selectedEventId, timeline]);

  return (
    <div className="relative w-full h-[320px] sm:h-[380px] rounded-3xl overflow-hidden border border-slate-200/80 shadow-soft bg-slate-100">
      <div ref={mapContainerRef} className="w-full h-full z-10" />

      {/* Floating Map Legend Indicator */}
      <div className="absolute bottom-3 left-3 z-20 bg-white/95 backdrop-blur-xs px-3 py-1.5 rounded-xl border border-slate-200/80 shadow-sm flex items-center gap-3 text-[10px] font-bold text-slate-700">
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-1 ring-white"></span>
          <span>Posko Masuk</span>
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-500 ring-1 ring-white"></span>
          <span>Tilok</span>
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500 ring-1 ring-white"></span>
          <span>Penindakan</span>
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3.5 h-0.5 bg-slate-900 border-t border-dashed border-[#FACC15]"></span>
          <span>Rute GPS</span>
        </span>
      </div>
    </div>
  );
}
