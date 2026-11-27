"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import {
  X,
  MapPin,
  Search,
  Plus,
  Loader2,
  Sparkles,
  HelpCircle,
  ExternalLink,
  Compass,
  Building2,
  ShieldAlert,
  Flag,
} from "lucide-react";
import { insertPatrolCheckpoint } from "@/lib/supabase/services";
import { searchPlacesHybrid, GeoSearchResult } from "@/lib/geo/placeSearchService";

// Dynamic import for Leaflet picker to prevent SSR window errors
const TilokMapPicker = dynamic(() => import("./TilokMapPicker"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[380px] rounded-2xl bg-slate-100 flex flex-col items-center justify-center text-slate-400 gap-2 border border-slate-200">
      <div className="w-8 h-8 border-3 border-[#FACC15] border-t-transparent rounded-full animate-spin"></div>
      <span className="text-xs font-semibold">Menyiapkan Peta Pemilihan Titik...</span>
    </div>
  ),
});

interface AddTilokModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTilokCreated: () => void;
}

// Quick Chips Spot Populer di Indramayu
const popularShortcuts = [
  { name: "Islamic Center", query: "Islamic Center Indramayu" },
  { name: "Pantai Karangsong", query: "Pantai Karangsong" },
  { name: "Pasar Baru", query: "Pasar Baru Indramayu" },
  { name: "Alun-Alun Jatibarang", query: "Alun-Alun Jatibarang" },
  { name: "Sport Centre", query: "Sport Centre Singalodra" },
  { name: "Pasar Mambo", query: "Pasar Mambo" },
  { name: "RSUD Indramayu", query: "RSUD Indramayu" },
];

export default function AddTilokModal({
  isOpen,
  onClose,
  onTilokCreated,
}: AddTilokModalProps) {
  const [name, setName] = useState("");
  const [latitude, setLatitude] = useState(-6.3350);
  const [longitude, setLongitude] = useState(108.3260);
  const [radiusMeters, setRadiusMeters] = useState(60);
  const [postLocationId, setPostLocationId] = useState<number>(1);
  const [assignedTeamId, setAssignedTeamId] = useState<number>(1);
  const [priorityLevel, setPriorityLevel] = useState<"tinggi" | "sedang" | "rutin">("sedang");
  const [description, setDescription] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<GeoSearchResult[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showHelper, setShowHelper] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  if (!isOpen) return null;

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      onClose();
    }, 200);
  };

  // Pencarian Cerdas Multi-Metode (Lokal + ArcGIS + Google Maps URL + Koordinat)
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

      // Jika hanya ada 1 hasil eksak (misal dari paste link Google Maps / koordinat), langsung terapkan
      if (results.length === 1 && results[0].source === "Google Maps Link / Koordinat") {
        handleSelectPlace(results[0]);
      }
    } catch (err) {
      console.warn("Pencarian gagal:", err);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectPlace = (place: GeoSearchResult) => {
    setLatitude(Number(place.lat.toFixed(6)));
    setLongitude(Number(place.lng.toFixed(6)));
    setName(place.name.startsWith("Tilok") ? place.name : `Tilok: ${place.name}`);
    setDescription(place.address);
    setSearchResults([]);
    setSearchQuery(place.name);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsSubmitting(true);
    try {
      await insertPatrolCheckpoint({
        name: name.trim(),
        latitude,
        longitude,
        radius_meters: radiusMeters,
        description: description.trim() || undefined,
        post_location_id: postLocationId,
        assigned_team_id: assignedTeamId,
        priority_level: priorityLevel,
      });

      onTilokCreated();
      handleClose();
    } catch (err) {
      console.warn("Gagal menyimpan tilok:", err);
    } finally {
      setIsSubmitting(false);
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
        className={`bg-white rounded-3xl max-w-5xl w-full max-h-[min(94vh,900px)] flex flex-col my-auto shadow-2xl border border-slate-100 relative overflow-hidden ${
          isClosing ? "animate-modal-out" : "animate-modal-pop"
        }`}
      >
        {/* Modal Header (Fixed Top) */}
        <div className="bg-[#0F172A] px-6 py-4.5 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#FACC15] flex items-center justify-center text-[#0F172A] font-black shadow-xs">
              <MapPin className="w-5 h-5 fill-slate-900 stroke-slate-900" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                Tambah Titik Sasaran Patroli (Tilok)
                <span className="text-[10px] bg-[#FACC15] text-slate-950 font-black px-2 py-0.5 rounded-full">
                  GPS Geofencing
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Pilih lokasi dari peta satelit/jalan, cari nama daerah, atau paste link Google Maps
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
        <form onSubmit={handleSubmit} className="p-5 sm:p-7 space-y-5 text-xs overflow-y-auto flex-1 min-h-0 scrollbar-thin">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Pencarian & Peta Luas (7 Kolom Desktop) */}
            <div className="lg:col-span-7 space-y-3.5">
              {/* 1. Fitur Search Multi-Engine */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="font-bold text-slate-700 flex items-center gap-1.5 text-xs">
                    <Search className="w-3.5 h-3.5 text-amber-500" />
                    Cari Lokasi / Paste Link Google Maps / Koordinat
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
                      3 Cara Menentukan Titik Tilok Akurat:
                    </div>
                    <ul className="list-disc list-inside space-y-1 text-slate-600 pl-1">
                      <li>
                        <b>Pencarian Nama:</b> Ketik nama tempat (misal: <i>Islamic Center Indramayu</i>, <i>Pantai Karangsong</i>).
                      </li>
                      <li>
                        <b>Paste Link Google Maps:</b> Buka Google Maps, klik Bagikan (Share link), lalu paste di sini.
                      </li>
                      <li>
                        <b>Paste Koordinat:</b> Salin koordinat GPS dari Maps (contoh: <code>-6.352331, 108.322940</code>).
                      </li>
                      <li>
                        <b>Klik / Tarik di Peta:</b> Anda juga dapat langsung mengklik atau menarik pin di atas peta di bawah.
                      </li>
                    </ul>
                  </div>
                )}

                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      placeholder="Ketik: Islamic Center, atau paste link Google Maps / koordinat..."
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

                {/* Dropdown Hasil Pencarian Akurat */}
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

                {/* Quick Chips Shortcut Populer */}
                <div className="mt-2 flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1 mr-1">
                    <Sparkles className="w-3 h-3 text-amber-500" /> Cepat:
                  </span>
                  {popularShortcuts.map((shortcut, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setSearchQuery(shortcut.query);
                        performSearch(shortcut.query);
                      }}
                      className="bg-slate-100 hover:bg-[#FACC15]/40 text-slate-700 hover:text-slate-900 px-2.5 py-1 rounded-xl text-[10px] font-bold transition-all cursor-pointer"
                    >
                      {shortcut.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* 2. Peta Interaktif Leaflet + Google Maps (Luas & Nyaman) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-bold text-slate-700 flex items-center gap-1.5 text-xs">
                    <Compass className="w-3.5 h-3.5 text-blue-600" />
                    Peta Titik Lokasi (Ujung Jarum Menancap Tepat di Titik Sasaran)
                  </span>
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
                  onChange={(lat, lng) => {
                    setLatitude(Number(lat.toFixed(6)));
                    setLongitude(Number(lng.toFixed(6)));
                  }}
                  height="h-[380px]"
                />
              </div>
            </div>

            {/* Right Column: Form Inputs & Konfigurasi Geofencing (5 Kolom Desktop) */}
            <div className="lg:col-span-5 space-y-4 flex flex-col justify-between">
              <div className="space-y-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1.5 text-xs">
                    Nama Titik Sasaran Patroli (Tilok) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Tilok 5: Islamic Center Indramayu"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:border-amber-400 focus:bg-white transition-all"
                    required
                  />
                </div>

                {/* Koordinat 2 Kolom */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1.5 text-xs">
                      Latitude Koordinat <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={latitude}
                      onChange={(e) => setLatitude(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs font-mono font-semibold"
                      required
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1.5 text-xs">
                      Longitude Koordinat <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={longitude}
                      onChange={(e) => setLongitude(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs font-mono font-semibold"
                      required
                    />
                  </div>
                </div>

                {/* Radius Geofencing Slider */}
                <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-700">Radius Geofencing Pemantauan</span>
                    <span className="bg-[#0F172A] text-[#FACC15] px-2.5 py-0.5 rounded-full text-xs font-black">
                      {radiusMeters} Meter
                    </span>
                  </div>
                  <input
                    type="range"
                    min="30"
                    max="200"
                    step="5"
                    value={radiusMeters}
                    onChange={(e) => setRadiusMeters(Number(e.target.value))}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                  <p className="text-[10px] text-slate-500 leading-relaxed">
                    Toleransi jarak GPS ponsel anggota dari titik pusat sasaran saat regu patroli dinas melakukan pemindaian atau laporan tilok.
                  </p>
                </div>

                {/* Sektor Posko & Regu Pengampu (Zonasi Wilayah Operasional) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1.5 text-xs flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-blue-600" />
                      Sektor Posko Pangkalan
                    </label>
                    <select
                      value={postLocationId}
                      onChange={(e) => {
                        const newPostId = Number(e.target.value);
                        setPostLocationId(newPostId);
                        // Auto-suggest default team based on sector
                        if (newPostId === 1 && (assignedTeamId % 2 === 0)) {
                          setAssignedTeamId(1);
                        } else if (newPostId === 2 && (assignedTeamId % 2 !== 0)) {
                          setAssignedTeamId(2);
                        }
                      }}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:border-amber-400 focus:bg-white transition-all cursor-pointer"
                    >
                      <option value={1}>Pos Pendopo (Sektor A - Kota)</option>
                      <option value={2}>Pos Mako (Sektor B - Margadadi)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1.5 text-xs flex items-center gap-1.5">
                      <Flag className="w-3.5 h-3.5 text-amber-600" />
                      Regu Pengampu Utama
                    </label>
                    <select
                      value={assignedTeamId}
                      onChange={(e) => setAssignedTeamId(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:border-amber-400 focus:bg-white transition-all cursor-pointer"
                    >
                      <option value={1}>Regu 1 (Danru Bripka Hendra)</option>
                      <option value={2}>Regu 2 (Danru Bripka Dedi)</option>
                      <option value={3}>Regu 3 (Danru Bripka Agus)</option>
                      <option value={4}>Regu 4 (Danru Bripka Joko)</option>
                      <option value={5}>Regu 5 (Danru Bripka Rian)</option>
                      <option value={6}>Regu 6 (Danru Bripka Toni)</option>
                      <option value={7}>Regu 7 (Danru Bripka Arif)</option>
                      <option value={8}>Regu 8 (Danru Bripka Wahyu)</option>
                    </select>
                  </div>
                </div>

                {/* Tingkat Kerawanan / Prioritas */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1.5 text-xs flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 text-rose-500" />
                    Tingkat Kerawanan / Prioritas Penindakan
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { value: "tinggi", label: "Tinggi", badge: "Rawan Trantibum", bgActive: "bg-rose-50 border-rose-300 text-rose-700" },
                      { value: "sedang", label: "Sedang", badge: "Pengawasan", bgActive: "bg-amber-50 border-amber-300 text-amber-800" },
                      { value: "rutin", label: "Rutin", badge: "Cipta Kondisi", bgActive: "bg-blue-50 border-blue-300 text-blue-700" },
                    ].map((p) => {
                      const isSelected = priorityLevel === p.value;
                      return (
                        <button
                          key={p.value}
                          type="button"
                          onClick={() => setPriorityLevel(p.value as any)}
                          className={`p-2 rounded-2xl border text-left transition-all cursor-pointer ${
                            isSelected
                              ? `${p.bgActive} font-black shadow-xs ring-1 ring-offset-0 ring-current`
                              : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-white"
                          }`}
                        >
                          <div className="text-[11px] font-extrabold">{p.label}</div>
                          <div className="text-[9px] opacity-75">{p.badge}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Keterangan Sasaran Penindakan */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1.5 text-xs">
                    Sasaran Penindakan / Catatan Khusus Dinas
                  </label>
                  <textarea
                    rows={4}
                    placeholder="Contoh: Pemantauan PKL trotoar, ketenteraman umum fasilitas kota, & pemeriksaan izin reklame..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5 text-xs font-medium focus:outline-none focus:border-amber-400 focus:bg-white transition-all resize-none"
                  />
                </div>
              </div>

              {/* Informative Dinas Badge */}
              <div className="p-3 bg-amber-50/70 border border-amber-200/80 rounded-2xl text-[11px] text-amber-900 leading-relaxed">
                🛡️ <b>Standar Operasional:</b> Titik tilok ini akan muncul di peta patroli anggota mobile. Kunjungan tercatat valid bila GPS petugas terdeteksi dalam radius toleransi {radiusMeters}m.
              </div>
            </div>
          </div>

          {/* Footer Actions (Sticky Bottom) */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3 shrink-0 sticky bottom-0 bg-white/95 backdrop-blur-xs py-2">
            <button
              type="button"
              onClick={handleClose}
              className="px-5 py-2.5 rounded-2xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-all cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-[#0F172A] hover:bg-slate-800 text-[#FACC15] font-black text-xs px-7 py-2.5 rounded-2xl flex items-center gap-2 shadow-sm transition-all cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin stroke-[2.5]" />
              ) : (
                <Plus className="w-4 h-4 stroke-[2.5]" />
              )}
              <span>{isSubmitting ? "Menyimpan ke Supabase..." : "Simpan Titik Tilok"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
