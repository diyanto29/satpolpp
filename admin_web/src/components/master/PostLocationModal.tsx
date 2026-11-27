"use client";

import React, { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import {
  X,
  MapPin,
  Search,
  Loader2,
  Sparkles,
  ExternalLink,
  HelpCircle,
  AlertCircle,
  Building2,
  Navigation,
} from "lucide-react";
import { insertPostLocation, updatePostLocation, PostLocationItem } from "@/lib/supabase/services";
import { searchPlacesHybrid, GeoSearchResult } from "@/lib/geo/placeSearchService";

// Dynamic import for Leaflet picker to prevent SSR window errors
const TilokMapPicker = dynamic(() => import("@/components/tilok/TilokMapPicker"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[380px] rounded-2xl bg-slate-100 flex flex-col items-center justify-center text-slate-400 gap-2 border border-slate-200">
      <div className="w-8 h-8 border-3 border-[#FACC15] border-t-transparent rounded-full animate-spin"></div>
      <span className="text-xs font-semibold">Menyiapkan Peta Titik Posko...</span>
    </div>
  ),
});

interface PostLocationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  postToEdit?: PostLocationItem | null;
}

// Preset Posko Penjagaan Strategis Satpol PP Indramayu
const quickPresets = [
  {
    name: "Pos Pendopo Indramayu",
    address: "Alun-Alun Indramayu, Jl. Mayjen Sutoyo No. 1",
    lat: -6.3262,
    lng: 108.3235,
    radius: 150,
  },
  {
    name: "Pos Mako Satpol PP",
    address: "Jl. RA Kartini No. 15, Margadadi, Indramayu",
    lat: -6.3315,
    lng: 108.3255,
    radius: 150,
  },
  {
    name: "Pos Siaga Simpang Lima",
    address: "Bundaran Simpang Lima, Karanganyar, Indramayu",
    lat: -6.3527,
    lng: 108.3250,
    radius: 120,
  },
  {
    name: "Pos Sport Centre Singalodra",
    address: "Kompleks Olahraga Sport Centre, Jl. Olahraga",
    lat: -6.3450,
    lng: 108.3230,
    radius: 150,
  },
  {
    name: "Pos Alun-Alun Jatibarang",
    address: "Kawasan Alun-Alun Jatibarang, Jl. Mayor Dasuki",
    lat: -6.4740,
    lng: 108.3090,
    radius: 150,
  },
  {
    name: "Pos Pantai Karangsong",
    address: "Sentra Wisata Bahari Karangsong, Indramayu",
    lat: -6.3120,
    lng: 108.3630,
    radius: 200,
  },
];

export default function PostLocationModal({
  isOpen,
  onClose,
  onSuccess,
  postToEdit,
}: PostLocationModalProps) {
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [latitude, setLatitude] = useState(-6.3262);
  const [longitude, setLongitude] = useState(108.3235);
  const [radiusMeters, setRadiusMeters] = useState(150);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<GeoSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showHelper, setShowHelper] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    if (postToEdit) {
      setName(postToEdit.name);
      setAddress(postToEdit.address || "");
      setLatitude(postToEdit.latitude);
      setLongitude(postToEdit.longitude);
      setRadiusMeters(postToEdit.radius_meters || 150);
      setSearchQuery("");
      setSearchResults([]);
    } else {
      setName("");
      setAddress("");
      setLatitude(-6.3262);
      setLongitude(108.3235);
      setRadiusMeters(150);
      setSearchQuery("");
      setSearchResults([]);
    }
    setErrorMsg(null);
    setIsClosing(false);
  }, [postToEdit, isOpen]);

  if (!isOpen) return null;

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      onClose();
    }, 200);
  };

  // Pencarian Cerdas Multi-Engine (Lokal Indramayu + ArcGIS + Google Maps URL + Koordinat)
  const performSearch = async (queryText: string) => {
    const q = queryText.trim();
    if (!q) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    try {
      const results = await searchPlacesHybrid(q);
      setSearchResults(results);

      // Jika hanya ada 1 hasil eksak (misal link Google Maps / koordinat), langsung terapkan
      if (results.length === 1 && results[0].source === "Google Maps Link / Koordinat") {
        handleSelectPlace(results[0]);
      }
    } catch (err) {
      console.warn("Pencarian lokasi posko gagal:", err);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectPlace = (place: GeoSearchResult) => {
    setLatitude(Number(place.lat.toFixed(6)));
    setLongitude(Number(place.lng.toFixed(6)));
    if (!name || name.trim() === "" || name.startsWith("Pos ")) {
      setName(place.name.startsWith("Pos ") ? place.name : `Pos ${place.name}`);
    }
    setAddress(place.address);
    setSearchResults([]);
    setSearchQuery(place.name);
  };

  const handleApplyPreset = (p: typeof quickPresets[0]) => {
    setName(p.name);
    setAddress(p.address);
    setLatitude(p.lat);
    setLongitude(p.lng);
    setRadiusMeters(p.radius);
    setSearchResults([]);
    setSearchQuery(p.name);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg("Nama posko penjagaan wajib diisi.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: name.trim(),
        address: address.trim() || undefined,
        latitude: Number(latitude),
        longitude: Number(longitude),
        radius_meters: Number(radiusMeters),
      };

      if (postToEdit) {
        await updatePostLocation(postToEdit.id, payload as any);
      } else {
        await insertPostLocation(payload as any);
      }
      onSuccess();
      handleClose();
    } catch (err: any) {
      setErrorMsg(err?.message || "Gagal menyimpan posko penjagaan.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto bg-slate-900/60 backdrop-blur-xs transition-opacity duration-200 ${
        isClosing ? "animate-backdrop-out" : "animate-backdrop-in"
      }`}
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div
        className={`bg-white rounded-3xl shadow-2xl max-w-5xl w-full max-h-[min(94vh,900px)] flex flex-col my-auto border border-slate-100 relative overflow-hidden ${
          isClosing ? "animate-modal-out" : "animate-modal-pop"
        }`}
      >
        {/* Header (Fixed Top) */}
        <div className="bg-[#0F172A] px-6 py-4.5 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#FACC15] flex items-center justify-center text-slate-950 font-black">
              <Building2 className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                {postToEdit ? "Edit Posko Penempatan" : "Tambah Posko Penjagaan"}
                <span className="text-[10px] bg-[#FACC15] text-slate-950 font-black px-2 py-0.5 rounded-full">
                  Presensi Geofence
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Tentukan titik posko di peta, cari alamat, dan atur toleransi radius geofencing presensi piket dinas
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body (Scrollable Body) */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-7 space-y-5 overflow-y-auto flex-1 min-h-0 scrollbar-thin">
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-2.5 text-xs text-rose-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Pencarian & Peta Luas (7 Kolom Desktop) */}
            <div className="lg:col-span-7 space-y-3.5">
              {/* 1. Pencarian Cerdas Multi-Engine */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Search className="w-3.5 h-3.5 text-amber-500" />
                    Cari Lokasi Posko / Paste Link Google Maps / Koordinat
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowHelper(!showHelper)}
                    className="text-[11px] text-blue-600 hover:text-blue-800 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <HelpCircle className="w-3 h-3" />
                    <span>Petunjuk</span>
                  </button>
                </div>

                {/* Helper Box Alternatif */}
                {showHelper && (
                  <div className="mb-3 bg-blue-50 border border-blue-200 p-3 rounded-2xl text-[11px] text-slate-700 space-y-1.5 animate-card-slide">
                    <div className="font-extrabold text-blue-900 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                      Cara Menentukan Titik Posko Penjagaan:
                    </div>
                    <ul className="list-disc list-inside space-y-1 text-slate-600 pl-1">
                      <li>
                        <b>Pencarian Nama:</b> Ketik nama gedung atau posko (contoh: <i>Pendopo Indramayu</i>, <i>Sport Centre</i>, <i>Islamic Center</i>).
                      </li>
                      <li>
                        <b>Paste Link Google Maps:</b> Buka Google Maps, klik Bagikan (Share link), dan paste di sini.
                      </li>
                      <li>
                        <b>Paste Koordinat:</b> Salin koordinat GPS dari Maps (contoh: <code>-6.3262, 108.3235</code>).
                      </li>
                      <li>
                        <b>Klik / Tarik di Peta:</b> Geser atau klik langsung di peta di bawah.
                      </li>
                    </ul>
                  </div>
                )}

                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      placeholder="Ketik nama posko, landmark, atau paste link Google Maps..."
                      value={searchQuery}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSearchQuery(val);
                        if (val.trim().length >= 2) {
                          performSearch(val);
                        } else if (!val.trim()) {
                          setSearchResults([]);
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          performSearch(searchQuery);
                        }
                      }}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs font-semibold focus:outline-none focus:border-amber-400 focus:bg-white transition-all"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery("");
                          setSearchResults([]);
                        }}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => performSearch(searchQuery)}
                    disabled={isSearching}
                    className="bg-[#0F172A] hover:bg-slate-800 text-white font-bold px-4 py-2.5 rounded-2xl flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                  >
                    {isSearching ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Search className="w-3.5 h-3.5" />
                    )}
                    <span>Cari</span>
                  </button>
                </div>

                {/* Dropdown Hasil Pencarian */}
                {searchResults.length > 0 && (
                  <div className="mt-2 bg-white rounded-2xl border border-slate-200 shadow-xl divide-y divide-slate-100 overflow-hidden max-h-56 overflow-y-auto z-20 relative">
                    {searchResults.map((item, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelectPlace(item)}
                        className="w-full text-left p-3 hover:bg-amber-50 text-[11px] flex items-start gap-2.5 transition-colors cursor-pointer group"
                      >
                        <div className="w-7 h-7 rounded-xl bg-amber-100 text-slate-900 flex items-center justify-center shrink-0 mt-0.5 group-hover:bg-[#FACC15] transition-colors">
                          <MapPin className="w-3.5 h-3.5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-extrabold text-slate-900 flex items-center gap-2">
                            <span>{item.name}</span>
                            <span
                              className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                                item.source === "Database Indramayu"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : item.source === "ArcGIS Global"
                                  ? "bg-blue-100 text-blue-800"
                                  : "bg-amber-100 text-amber-800"
                              }`}
                            >
                              {item.source}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-500 line-clamp-1 mt-0.5">
                            {item.address}
                          </div>
                          <div className="text-[9px] text-amber-600 font-mono font-semibold mt-0.5">
                            📍 {item.lat.toFixed(6)}, {item.lng.toFixed(6)}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {/* Preset Posko Cepat Satpol PP */}
                <div className="flex items-center gap-1.5 flex-wrap pt-2">
                  <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1 mr-1">
                    <Sparkles className="w-3 h-3 text-amber-500" /> Posko Populer:
                  </span>
                  {quickPresets.map((p) => (
                    <button
                      key={p.name}
                      type="button"
                      onClick={() => handleApplyPreset(p)}
                      className="text-[10px] font-bold bg-slate-100 hover:bg-amber-100 hover:text-amber-900 text-slate-700 px-2.5 py-1 rounded-xl transition-all cursor-pointer"
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* 2. Peta Interaktif Leaflet + Google Maps Basemap */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Navigation className="w-3.5 h-3.5 text-blue-600" />
                    Peta Titik Posko (Klik atau Geser Pin Emas di Peta)
                  </label>
                  <a
                    href={`https://www.google.com/maps?q=${latitude},${longitude}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[10px] text-blue-600 hover:underline font-bold flex items-center gap-1"
                  >
                    <span>Cek di Google Maps Web</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                <TilokMapPicker
                  latitude={latitude}
                  longitude={longitude}
                  radius={radiusMeters}
                  onChange={(newLat, newLng) => {
                    setLatitude(Number(newLat.toFixed(6)));
                    setLongitude(Number(newLng.toFixed(6)));
                  }}
                  height="h-[380px]"
                />
              </div>
            </div>

            {/* Right Column: Form Inputs & Geofencing Presensi (5 Kolom Desktop) */}
            <div className="lg:col-span-5 space-y-4 flex flex-col justify-between">
              <div className="space-y-4">
                {/* 3. Input Nama & Alamat Posko */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    Nama Posko Penjagaan <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Pos Pendopo Indramayu, Pos Mako Satpol PP"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-amber-400 focus:bg-white rounded-2xl px-4 py-2.5 text-xs font-medium text-slate-900 focus:outline-none transition-all"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    Alamat Lengkap Posko
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Jl. Mayjen Sutoyo No. 1, Alun-Alun Indramayu"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-amber-400 focus:bg-white rounded-2xl px-4 py-2.5 text-xs font-medium text-slate-900 focus:outline-none transition-all"
                  />
                </div>

                {/* 4. Koordinat Latitude & Longitude */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">
                      Latitude Koordinat <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="number"
                      step="any"
                      required
                      value={latitude}
                      onChange={(e) => setLatitude(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-amber-400 focus:bg-white rounded-2xl px-3.5 py-2.5 text-xs font-mono font-medium text-slate-900 focus:outline-none transition-all"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">
                      Longitude Koordinat <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="number"
                      step="any"
                      required
                      value={longitude}
                      onChange={(e) => setLongitude(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-amber-400 focus:bg-white rounded-2xl px-3.5 py-2.5 text-xs font-mono font-medium text-slate-900 focus:outline-none transition-all"
                    />
                  </div>
                </div>

                {/* 5. Radius Geofencing Presensi Slider */}
                <div className="space-y-2 p-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-700">Radius Geofencing Presensi Dinas</span>
                    <span className="bg-[#0F172A] text-[#FACC15] px-2.5 py-0.5 rounded-full text-xs font-black">
                      {radiusMeters} Meter
                    </span>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={500}
                    step={10}
                    value={radiusMeters}
                    onChange={(e) => setRadiusMeters(Number(e.target.value))}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                  <p className="text-[10px] text-slate-500 leading-relaxed">
                    Petugas hanya dapat melakukan absensi check-in piket bila GPS ponsel berada di dalam radius {radiusMeters}m dari posko (lingkaran kuning di peta).
                  </p>
                </div>
              </div>

              {/* Informative Dinas Badge */}
              <div className="p-3 bg-amber-50/70 border border-amber-200/80 rounded-2xl text-[11px] text-amber-900 leading-relaxed">
                🏢 <b>Presensi Siaga:</b> Posko ini menjadi titik referensi absensi shift bagi regu yang bertugas. Pastikan titik berada tepat di tengah area penjagaan.
              </div>
            </div>
          </div>

          {/* Sticky Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 shrink-0 sticky bottom-0 bg-white/95 backdrop-blur-xs py-2">
            <button
              type="button"
              onClick={handleClose}
              className="px-5 py-2.5 rounded-2xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-all cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="bg-[#0F172A] hover:bg-slate-800 text-[#FACC15] font-black text-xs px-7 py-2.5 rounded-2xl shadow-sm transition-all cursor-pointer disabled:opacity-50"
            >
              {loading ? "Menyimpan..." : postToEdit ? "Simpan Perubahan" : "Tambah Posko"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
