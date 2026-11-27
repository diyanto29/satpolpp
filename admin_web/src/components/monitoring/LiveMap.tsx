"use client";

/**
 * ============================================================================
 * [SKRIPSI - BAB 3 & 4] KOMPONEN LIVE TRACKING & MONITORING REAL-TIME SATPOL PP
 * ============================================================================
 * Fitur Utama:
 * 1. Live Tracking Multi-Personil dengan WARNA UNIK KONTUR untuk setiap petugas:
 *    - 🟡 Bripka Hendra (Emas)
 *    - 🔵 Briptu Agus (Biru Royal)
 *    - 🟣 Bripda Dani (Ungu)
 *    - 🩵 Briptu Iwan (Cyan)
 *    - 🟢 Bripka Dedi (Hijau Emerald)
 *    - 🔴 Bripda Rian (Merah Mawar)
 * 2. Tombol "Pantau Multi (Fit Semua)" untuk melihat seluruh personil serentak.
 * 3. Focus & Follow Mode 1 Petugas (Camera Lock, Smooth Auto-Pan, Radar Target).
 * 4. Pemutar Rute Interaktif (Time-Scrubber / Route Replay) 08:00 - 15:30 WIB.
 * 5. Visualisasi Geofencing Posko (150m radius) & Tilok Target Patroli.
 */

import React, { useEffect, useRef, useState, useMemo } from "react";
import L from "leaflet";
import {
  Users,
  Filter,
  CheckCircle2,
  Lock,
  Unlock,
  Play,
  Pause,
  RotateCcw,
  Clock,
  Maximize2,
  Eye,
} from "lucide-react";
import { Personnel, initialPersonnelList } from "@/types/personnel";
import { subscribeToRealtimeLocations } from "@/lib/supabase/services";

interface LiveMapProps {
  selectedPersonnelId: number | null;
  onSelectPersonnel: (personnel: Personnel) => void;
  isFollowMode?: boolean;
  onToggleFollowMode?: (follow: boolean) => void;
}

export default function LiveMap({
  selectedPersonnelId,
  onSelectPersonnel,
  isFollowMode: externalFollowMode,
  onToggleFollowMode,
}: LiveMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<{ [key: number]: L.Marker }>({});
  const polylinesRef = useRef<{ [key: number]: L.Polyline }>({});
  const focusCircleRef = useRef<L.CircleMarker | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);

  // State Kontrol Peta
  const [filterMode, setFilterMode] = useState<"all" | "regu2" | "regu1">("all");
  const [mapType, setMapType] = useState<"streets" | "hybrid">("streets");
  const [internalFollowMode, setInternalFollowMode] = useState<boolean>(false);
  const isFollowMode = externalFollowMode !== undefined ? externalFollowMode : internalFollowMode;

  // State Pemutar Rute (Route Replay)
  const [isReplaying, setIsReplaying] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [replayStep, setReplayStep] = useState<number>(2);
  const [replaySpeed, setReplaySpeed] = useState<number>(1); // 1x, 2x, 4x

  // Personil yang sedang dipilih
  const activePersonnel = useMemo(() => {
    return initialPersonnelList.find((p) => p.id === selectedPersonnelId) || initialPersonnelList[0];
  }, [selectedPersonnelId]);

  // Deret Jam Replay Rute
  const replayTimestamps = [
    "08:00 WIB (Check-in Pos Pendopo)",
    "09:15 WIB (Patroli Taman Cimanuk)",
    "10:20 WIB (Jl. Sudirman Kota)",
    "11:30 WIB (Pasar Baru Indramayu)",
    "13:00 WIB (Sport Centre Indramayu)",
    "14:15 WIB (Simpang Lima Tugu Mangga)",
    "15:30 WIB (Kembali ke Pos Pendopo)",
  ];

  const toggleFollow = (val: boolean) => {
    setInternalFollowMode(val);
    if (onToggleFollowMode) onToggleFollowMode(val);
  };

  // Fungsi Zoom Out untuk Memantau Seluruh Personil Sekaligus (Fit All Bounds)
  const handleFitAll = () => {
    if (!mapInstanceRef.current) return;
    toggleFollow(false);
    const allCoords = initialPersonnelList.map((p) => p.lastCoords);
    const bounds = L.latLngBounds(allCoords);
    mapInstanceRef.current.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 });
  };

  // 1. Inisialisasi Peta Leaflet
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const centerLat = -6.3350;
    const centerLng = 108.3260;

    const map = L.map(mapContainerRef.current, {
      zoomControl: false,
      attributionControl: false,
    }).setView([centerLat, centerLng], 14);

    // Google Maps Streets Tile
    const googleStreets = L.tileLayer(
      "https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}",
      { maxZoom: 20, subdomains: ["mt0", "mt1", "mt2", "mt3"] }
    ).addTo(map);

    tileLayerRef.current = googleStreets;
    L.control.zoom({ position: "topleft" }).addTo(map);

    // Lingkaran Target Focus Radar
    const focusCircle = L.circleMarker([centerLat, centerLng], {
      radius: 26,
      fillColor: "#FACC15",
      fillOpacity: 0.22,
      color: "#FACC15",
      weight: 2.5,
      dashArray: "4, 4",
    });
    focusCircleRef.current = focusCircle;

    // A. Pos Pendopo & Geofencing (150m)
    const pendopoCoords: [number, number] = [-6.3262, 108.3235];
    L.circleMarker(pendopoCoords, {
      radius: 9,
      fillColor: "#2563EB",
      color: "#FFFFFF",
      weight: 3,
      fillOpacity: 1,
    }).addTo(map).bindPopup("<b>POSKO PENDOPO INDRAMAYU</b><br>Alun-Alun Indramayu (Geofence 150m)");

    L.circle(pendopoCoords, {
      radius: 150,
      color: "#2563EB",
      fillColor: "#3B82F6",
      fillOpacity: 0.12,
      weight: 2,
      dashArray: "5, 5",
    }).addTo(map);

    // B. Pos Mako & Geofencing (150m)
    const makoCoords: [number, number] = [-6.3315, 108.3255];
    L.circleMarker(makoCoords, {
      radius: 9,
      fillColor: "#059669",
      color: "#FFFFFF",
      weight: 3,
      fillOpacity: 1,
    }).addTo(map).bindPopup("<b>MAKO SATPOL PP INDRAMAYU</b><br>Jl. RA Kartini No. 15 (Geofence 150m)");

    L.circle(makoCoords, {
      radius: 150,
      color: "#059669",
      fillColor: "#10B981",
      fillOpacity: 0.12,
      weight: 2,
      dashArray: "5, 5",
    }).addTo(map);

    // C. Titik Sasaran Tilok Indramayu
    const tilokPoints: { coords: [number, number]; title: string; desc: string; color: string }[] = [
      { coords: [-6.3280, 108.3225], title: "Tilok 1: Taman Cimanuk", desc: "Patroli Cipta Kondisi & Trantibum", color: "#F59E0B" },
      { coords: [-6.3417, 108.3298], title: "Tilok 2: Pasar Baru Indramayu", desc: "Penertiban PKL Trotoar (Jl. Sudirman)", color: "#EF4444" },
      { coords: [-6.3450, 108.3230], title: "Tilok 3: Sport Centre", desc: "Pengawasan Fasilitas Umum", color: "#F59E0B" },
      { coords: [-6.3527, 108.3250], title: "Tilok 4: Simpang Lima", desc: "Tugu Mangga Indramayu", color: "#F59E0B" },
    ];

    tilokPoints.forEach((tp) => {
      L.circleMarker(tp.coords, {
        radius: 7.5,
        fillColor: tp.color,
        color: "#FFFFFF",
        weight: 2,
        fillOpacity: 1,
      }).addTo(map).bindPopup(`<b>${tp.title}</b><br>${tp.desc}`);
    });

    // D. Render Marker & Polyline Setiap Personil DENGAN WARNA KHAS MASING-MASING
    initialPersonnelList.forEach((person) => {
      const isLead = person.id === 1;
      const markerHtml = `
        <div style="display: flex; align-items: center; cursor: pointer; transition: transform 0.2s;">
          <div style="width: 34px; height: 34px; border-radius: 9999px; background: ${
            person.color
          }; border: 2.5px solid #FFFFFF; display: flex; align-items: center; justify-content: center; color: ${
            person.color === "#F59E0B" ? "#0F172A" : "#FFFFFF"
          }; font-size: 11px; font-weight: 900; box-shadow: 0 4px 14px rgba(0,0,0,0.35); position: relative;">
            ${person.avatarInitials}
            ${
              person.status === "patroli"
                ? `<span style="position: absolute; top: -3px; right: -3px; width: 10px; height: 10px; border-radius: 9999px; background: #10B981; border: 2px solid #FFFFFF;"></span>`
                : person.status === "penindakan"
                ? `<span style="position: absolute; top: -3px; right: -3px; width: 10px; height: 10px; border-radius: 9999px; background: #EF4444; border: 2px solid #FFFFFF;"></span>`
                : ""
            }
          </div>
          <div style="margin-left: 5px; background: #FFFFFF; color: #0F172A; font-weight: 800; font-size: 9.5px; padding: 2px 8px; border-radius: 9999px; box-shadow: 0 2px 8px rgba(0,0,0,0.15); display: flex; align-items: center; gap: 4px; border: 2px solid ${
            person.color
          }; white-space: nowrap;">
            <span style="width: 6px; height: 6px; border-radius: 9999px; background: ${person.color};"></span>
            ${person.name.split(" ")[0]} ${person.speed > 0 ? `(${person.speed}k)` : ""}
          </div>
        </div>
      `;

      const icon = L.divIcon({
        className: `custom-marker-${person.id}`,
        html: markerHtml,
        iconSize: [100, 34],
        iconAnchor: [17, 17],
      });

      const marker = L.marker(person.lastCoords, { icon, riseOnHover: true }).addTo(map);

      marker.bindPopup(`
        <div style="font-family: inherit; font-size: 12px; line-height: 1.4; min-width: 190px;">
          <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 4px;">
            <span style="width: 10px; height: 10px; border-radius: 9999px; background: ${person.color};"></span>
            <b style="font-size: 13px; color: #0F172A;">${person.name}</b>
          </div>
          <span style="color: #64748B;">NIP: ${person.nip} • ${person.roleTitle}</span><br>
          <div style="margin-top: 4px; padding-top: 4px; border-top: 1px solid #E2E8F0;">
            <b>Armada:</b> ${person.vehicleName || "Patroli"}<br>
            <b>Kecepatan:</b> ${person.speed} km/h • <b>Baterai:</b> ${person.battery}%<br>
            <b>Sinyal GPS:</b> ±${person.accuracyMeters}m (Anti-Mock Valid)<br>
            <span style="color: ${person.status === "penindakan" ? "#EF4444" : "#059669"}; font-weight: bold;">
              ● Status: ${person.status.toUpperCase()}
            </span>
          </div>
        </div>
      `);

      marker.on("click", () => {
        onSelectPersonnel(person);
        toggleFollow(true);
      });

      markersRef.current[person.id] = marker;

      // Polyline Jejak Rute Patroli dengan Warna Unik Petugas
      if (person.route.length > 1) {
        const polyline = L.polyline(person.route, {
          color: person.color,
          weight: isLead ? 4 : 3,
          opacity: 0.85,
          dashArray: person.id === 3 ? "5, 5" : person.id === 6 ? "4, 4" : undefined,
        }).addTo(map);

        polylinesRef.current[person.id] = polyline;
      }
    });

    mapInstanceRef.current = map;

    // Loop Simulasi Pergerakan Live Multi-Personil (Setiap 2.8 detik)
    let simStep1 = 2;
    let simStep3 = 1;
    let simStep5 = 0;

    const interval = setInterval(() => {
      // 1. Bergerak: Hendra & Agus (Mobil Ranger 02)
      simStep1 = (simStep1 + 1) % initialPersonnelList[0].route.length;
      const coords1 = initialPersonnelList[0].route[simStep1];
      markersRef.current[1]?.setLatLng(coords1);
      markersRef.current[2]?.setLatLng([coords1[0] + 0.00008, coords1[1] + 0.00008]);

      // 2. Bergerak: Dani (Motor Trail Reaksi Cepat)
      simStep3 = (simStep3 + 1) % initialPersonnelList[2].route.length;
      const coords3 = initialPersonnelList[2].route[simStep3];
      markersRef.current[3]?.setLatLng(coords3);

      // 3. Bergerak: Dedi (Mobil Patroli Mako)
      simStep5 = (simStep5 + 1) % initialPersonnelList[4].route.length;
      const coords5 = initialPersonnelList[4].route[simStep5];
      markersRef.current[5]?.setLatLng(coords5);

      // Jika Follow Mode Aktif untuk personil terpilih, pan kamera otomatis mengikuti petugas itu
      if (mapInstanceRef.current && isFollowMode && selectedPersonnelId) {
        const activeMarker = markersRef.current[selectedPersonnelId];
        if (activeMarker) {
          const latLng = activeMarker.getLatLng();
          mapInstanceRef.current.panTo(latLng, { animate: true, duration: 0.8 });
          focusCircleRef.current?.setLatLng(latLng);
        }
      }
    }, 2800);

    // Langganan Realtime CDC Supabase (location_logs)
    const unsubscribeLocations = subscribeToRealtimeLocations((newLoc) => {
      if (!mapInstanceRef.current) return;
      const lat = newLoc.latitude;
      const lng = newLoc.longitude;

      // Target marker personil
      const targetId = newLoc.attendance_id ? ((newLoc.attendance_id - 1) % 6) + 1 : 1;
      const targetMarker = markersRef.current[targetId] || markersRef.current[1];

      if (targetMarker) {
        targetMarker.setLatLng([lat, lng]);

        // Perpanjang Polyline Jejak Rute
        const polyline = polylinesRef.current[targetId];
        if (polyline) {
          const latLngs = polyline.getLatLngs() as L.LatLng[];
          latLngs.push(L.latLng(lat, lng));
          polyline.setLatLngs(latLngs);
        }

        if (isFollowMode && selectedPersonnelId === targetId) {
          mapInstanceRef.current.panTo([lat, lng], { animate: true, duration: 0.8 });
          focusCircleRef.current?.setLatLng([lat, lng]);
        }
      }
    });

    return () => {
      clearInterval(interval);
      unsubscribeLocations();
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // 2. Efek Kamera saat Personil Dipilih atau Follow Mode Diaktifkan
  useEffect(() => {
    if (!mapInstanceRef.current || !activePersonnel) return;

    if (isFollowMode) {
      mapInstanceRef.current.flyTo(activePersonnel.lastCoords, 16, { duration: 1.0 });
      markersRef.current[activePersonnel.id]?.openPopup();

      if (focusCircleRef.current) {
        focusCircleRef.current.setLatLng(activePersonnel.lastCoords);
        if (!mapInstanceRef.current.hasLayer(focusCircleRef.current)) {
          focusCircleRef.current.addTo(mapInstanceRef.current);
        }
      }
    } else {
      if (focusCircleRef.current && mapInstanceRef.current.hasLayer(focusCircleRef.current)) {
        mapInstanceRef.current.removeLayer(focusCircleRef.current);
      }
    }
  }, [selectedPersonnelId, isFollowMode, activePersonnel]);

  // 3. Efek Replay Rute Patroli (Time-Scrubber)
  useEffect(() => {
    if (!isReplaying || !mapInstanceRef.current || !activePersonnel) return;

    const route = activePersonnel.route;
    if (route && route[replayStep]) {
      const stepCoords = route[replayStep];
      markersRef.current[activePersonnel.id]?.setLatLng(stepCoords);
      mapInstanceRef.current.panTo(stepCoords, { animate: true });

      if (focusCircleRef.current) {
        focusCircleRef.current.setLatLng(stepCoords);
      }
    }
  }, [replayStep, isReplaying, activePersonnel]);

  // Loop Timer Replay jika tombol Play ditekan
  useEffect(() => {
    let playTimer: NodeJS.Timeout;
    if (isReplaying && isPlaying) {
      const intervalMs = Math.max(800, 2400 / replaySpeed);
      playTimer = setInterval(() => {
        setReplayStep((prev) => {
          const maxStep = (activePersonnel.route?.length || 1) - 1;
          if (prev >= maxStep) {
            setIsPlaying(false);
            return maxStep;
          }
          return prev + 1;
        });
      }, intervalMs);
    }
    return () => clearInterval(playTimer);
  }, [isReplaying, isPlaying, replaySpeed, activePersonnel]);

  // 4. Pengubah Layer Peta (Streets vs Satelit)
  const changeTile = (type: "streets" | "hybrid") => {
    setMapType(type);
    if (!mapInstanceRef.current || !tileLayerRef.current) return;

    mapInstanceRef.current.removeLayer(tileLayerRef.current);

    let newUrl = "https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}";
    if (type === "hybrid") newUrl = "https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}";

    tileLayerRef.current = L.tileLayer(newUrl, {
      maxZoom: 20,
      subdomains: ["mt0", "mt1", "mt2", "mt3"],
    }).addTo(mapInstanceRef.current);
  };

  return (
    <div className="bg-white p-3.5 rounded-3xl shadow-soft border border-slate-100 relative overflow-hidden flex flex-col space-y-3">
      {/* Map Element Container */}
      <div className="relative rounded-2xl overflow-hidden">
        <div
          ref={mapContainerRef}
          className="w-full h-[520px] lg:h-[calc(100vh-250px)] rounded-2xl z-0"
        />

        {/* 1. Floating Top-Left: Filter Regu & Personil */}
        <div className="absolute top-4 left-4 z-[1000] bg-white/95 backdrop-blur-md p-1.5 rounded-2xl shadow-elevated border border-slate-100 text-xs flex items-center gap-1.5">
          <span className="text-[10px] font-bold text-slate-400 pl-2 pr-1 flex items-center gap-1">
            <Filter className="w-3 h-3" /> Cakupan:
          </span>
          <button
            onClick={() => setFilterMode("all")}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
              filterMode === "all"
                ? "bg-[#0F172A] text-white shadow-xs font-black"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            Semua (6 Personil)
          </button>
          <button
            onClick={() => setFilterMode("regu2")}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              filterMode === "regu2"
                ? "bg-[#FACC15] text-[#0F172A] shadow-xs font-black"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
            Regu 2 (Patroli)
          </button>
          <button
            onClick={() => setFilterMode("regu1")}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              filterMode === "regu1"
                ? "bg-emerald-600 text-white shadow-xs font-black"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            Regu 1 (Mako)
          </button>
        </div>

        {/* 2. Floating Top-Right: Tombol Fit All (Pantau Multi), Follow Mode, dan Layer Switcher */}
        <div className="absolute top-4 right-4 z-[1000] flex items-center gap-2">
          {/* Tombol Pantau Multi (Fit Semua Personil) */}
          <button
            onClick={handleFitAll}
            className="px-3.5 py-2 rounded-2xl text-xs font-black transition-all flex items-center gap-1.5 bg-white/95 backdrop-blur-md text-slate-800 hover:bg-slate-100 border border-slate-200/80 shadow-elevated cursor-pointer hover:scale-105 active:scale-95"
            title="Lihat Seluruh Personil Sekaligus (Fit Bounds)"
          >
            <Maximize2 className="w-3.5 h-3.5 text-blue-600" />
            <span>Pantau Multi (Fit Semua)</span>
          </button>

          {/* Tombol Follow Mode 1 Petugas */}
          <button
            onClick={() => toggleFollow(!isFollowMode)}
            className={`px-3.5 py-2 rounded-2xl text-xs font-black transition-all flex items-center gap-1.5 shadow-elevated cursor-pointer ${
              isFollowMode
                ? "bg-[#FACC15] text-[#0F172A] ring-2 ring-[#0F172A]/20 scale-105"
                : "bg-white/95 backdrop-blur-md text-slate-700 hover:bg-slate-100 border border-slate-100"
            }`}
            title="Kunci Kamera & Ikuti Pergerakan Petugas Terpilih"
          >
            {isFollowMode ? (
              <>
                <Lock className="w-3.5 h-3.5" />
                <span>Kamera Kunci ({activePersonnel.name.split(" ")[0]})</span>
              </>
            ) : (
              <>
                <Unlock className="w-3.5 h-3.5 text-slate-400" />
                <span>Bebas</span>
              </>
            )}
          </button>

          {/* Toggle Map Street / Hybrid */}
          <div className="bg-white/95 backdrop-blur-md p-1 rounded-2xl shadow-elevated border border-slate-100 text-xs flex items-center gap-1">
            <button
              onClick={() => changeTile("streets")}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                mapType === "streets" ? "bg-[#0F172A] text-white shadow-xs" : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              Peta
            </button>
            <button
              onClick={() => changeTile("hybrid")}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                mapType === "hybrid" ? "bg-[#0F172A] text-white shadow-xs" : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              Satelit
            </button>
          </div>
        </div>

        {/* 3. Floating Bottom-Left: Legenda Multi-Warna Personil */}
        <div className="absolute bottom-4 left-4 z-[1000] bg-white/95 backdrop-blur-md px-4 py-2.5 rounded-2xl shadow-elevated border border-slate-100 text-xs flex flex-wrap items-center gap-3">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider pr-1">
            Warna Petugas:
          </span>
          {initialPersonnelList.map((p) => (
            <button
              key={p.id}
              onClick={() => {
                onSelectPersonnel(p);
                toggleFollow(true);
              }}
              className="flex items-center gap-1.5 hover:scale-105 transition-transform cursor-pointer"
              title={`Klik untuk fokus ke ${p.name}`}
            >
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: p.color }}
              ></span>
              <span className="text-slate-800 font-bold text-[11px]">
                {p.name.split(" ")[0]}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* =========================================================================
          4. TOOLBAR REPLAY JEJAK RUTE PATROLI (TIME-SCRUBBER)
      ========================================================================== */}
      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-2.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-xl bg-[#0F172A] text-[#FACC15] flex items-center justify-center font-black text-xs shadow-xs">
              <Clock className="w-3.5 h-3.5" />
            </div>
            <div>
              <h4 className="text-xs font-black text-slate-900 flex items-center gap-2">
                Pemutar Jejak Rute Patroli Hari Ini (Route Time-Scrubber)
                <span className="text-[10px] bg-[#FACC15] text-[#0F172A] px-2 py-0.5 rounded-full font-black">
                  Audit Linimasa
                </span>
              </h4>
              <p className="text-[11px] text-slate-500">
                Putar ulang rekam jejak koordinat GPS petugas dari apel masuk sampai selesai dinas.
              </p>
            </div>
          </div>

          {/* Toggle Aktifkan Mode Replay */}
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              onClick={() => {
                setIsReplaying(!isReplaying);
                setIsPlaying(false);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                isReplaying
                  ? "bg-rose-500 text-white shadow-xs"
                  : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-200"
              }`}
            >
              {isReplaying ? "Kembali ke Live GPS 🔴" : "Mulai Replay Rute ⏪"}
            </button>
          </div>
        </div>

        {/* Kontrol Player Replay jika Aktif */}
        {isReplaying && (
          <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs space-y-3 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              {/* Tombol Play / Pause / Reset */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="w-8 h-8 rounded-xl bg-[#0F172A] text-[#FACC15] flex items-center justify-center font-black hover:scale-105 active:scale-95 transition-all cursor-pointer shadow-xs"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                </button>
                <button
                  onClick={() => {
                    setIsPlaying(false);
                    setReplayStep(0);
                  }}
                  className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-all cursor-pointer"
                  title="Ulangi dari Awal"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>

                {/* Speed Multiplier */}
                <div className="flex items-center gap-1 ml-2 bg-slate-100 p-1 rounded-xl text-[10px] font-black">
                  {[1, 2, 4].map((spd) => (
                    <button
                      key={spd}
                      onClick={() => setReplaySpeed(spd)}
                      className={`px-2 py-0.5 rounded-lg cursor-pointer transition-all ${
                        replaySpeed === spd ? "bg-[#0F172A] text-[#FACC15] shadow-xs" : "text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {spd}x
                    </button>
                  ))}
                </div>
              </div>

              {/* Timestamp Keterangan Saat Ini */}
              <div className="text-xs font-black text-slate-800 bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-200 text-right">
                <span>Waktu Perjalanan: </span>
                <span className="text-amber-900">{replayTimestamps[replayStep] || "08:00 WIB"}</span>
              </div>
            </div>

            {/* Slider Bar Timeline */}
            <div className="space-y-1">
              <input
                type="range"
                min={0}
                max={(activePersonnel.route?.length || 1) - 1}
                value={replayStep}
                onChange={(e) => {
                  setIsPlaying(false);
                  setReplayStep(Number(e.target.value));
                }}
                className="w-full accent-[#0F172A] cursor-pointer h-2 bg-slate-200 rounded-lg"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-bold px-1">
                <span>08:00 (Check-in Pos Pendopo)</span>
                <span>11:30 (Pasar Baru)</span>
                <span>15:30 (Kembali Pos)</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
