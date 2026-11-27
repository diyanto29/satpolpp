"use client";

/**
 * ============================================================================
 * [SKRIPSI - BAB 3 & 4] KARTU DETAIL PEMANTAUAN & LIVE TRACKING PERSONIL
 * ============================================================================
 * Menyediakan DUA MODE PEMANTAUAN FLEKSIBEL:
 * 1. Mode Pantau Multi-Personil:
 *    - Menampilkan roster seluruh petugas aktif serentak dengan WARNA UNIK KHAS
 *    - Indikator kecepatan, daya baterai, tilok lokasi, dan armada masing-masing
 * 2. Mode Fokus Detail 1 Petugas (Solo Cockpit):
 *    - Tombol Kunci Kamera & Live Follow Mode
 *    - Metrik Cockpit: Speedometer, Bearing Kompas, Sinyal GPS Anti-Mock, Baterai
 *    - Stepper 4 Tilok Indramayu & Bukti Foto Geotag
 *    - Tombol Panggil Petugas & Form Disposisi Cepat
 */

import React, { useState } from "react";
import {
  Check,
  MapPin,
  Phone,
  Star,
  Camera,
  ShieldCheck,
  Battery,
  Gauge,
  Compass,
  Lock,
  Unlock,
  Radio,
  Send,
  Navigation,
  Clock,
  Car,
  Users,
  User,
  ChevronRight,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { Personnel, initialPersonnelList } from "@/types/personnel";

interface PatrolOverviewCardProps {
  selectedPersonnel: Personnel;
  onSelectPersonnel: (person: Personnel) => void;
  onOpenReportModal?: () => void;
  isFollowMode?: boolean;
  onToggleFollowMode?: (follow: boolean) => void;
}

export default function PatrolOverviewCard({
  selectedPersonnel,
  onSelectPersonnel,
  onOpenReportModal,
  isFollowMode = true,
  onToggleFollowMode,
}: PatrolOverviewCardProps) {
  // Tab Mode: "multi" (Semua Personil) vs "solo" (Fokus 1 Petugas)
  const [viewTab, setViewTab] = useState<"multi" | "solo">("multi");
  const [isDisposisiOpen, setIsDisposisiOpen] = useState(false);
  const [disposisiText, setDisposisiText] = useState("");
  const [disposisiSent, setDisposisiSent] = useState(false);

  const handleSendDisposisi = (e: React.FormEvent) => {
    e.preventDefault();
    if (!disposisiText.trim()) return;
    setDisposisiSent(true);
    setTimeout(() => {
      setDisposisiSent(false);
      setIsDisposisiOpen(false);
      setDisposisiText("");
    }, 1500);
  };

  const handleSelectAndSolo = (person: Personnel) => {
    onSelectPersonnel(person);
    if (onToggleFollowMode) onToggleFollowMode(true);
    setViewTab("solo");
  };

  return (
    <div className="bg-white p-6 rounded-3xl shadow-soft border border-slate-100 interactive-card space-y-4">
      {/* 1. Header Tab: Pengalih Mode Pantau Multi vs Fokus 1 Petugas */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 gap-2">
        <div className="bg-slate-100 p-1 rounded-2xl flex items-center gap-1 text-xs font-black w-full">
          <button
            onClick={() => {
              setViewTab("multi");
              if (onToggleFollowMode) onToggleFollowMode(false);
            }}
            className={`flex-1 py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              viewTab === "multi"
                ? "bg-[#0F172A] text-[#FACC15] shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Pantau Multi ({initialPersonnelList.length})</span>
          </button>

          <button
            onClick={() => setViewTab("solo")}
            className={`flex-1 py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              viewTab === "solo"
                ? "bg-[#0F172A] text-[#FACC15] shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Fokus 1 Petugas</span>
          </button>
        </div>
      </div>

      {/* =========================================================================
          TAMPILAN A: MODE PANTAU MULTI-PERSONIL (SEMUA REGUID & WARNA UNIK)
      ========================================================================== */}
      {viewTab === "multi" ? (
        <div className="space-y-3.5 animate-fade-in">
          {/* Ringkasan Status Pasukan */}
          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/70 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="font-extrabold text-slate-800">
                6 Petugas Aktif Lapangan
              </span>
            </div>
            <span className="text-[10px] font-bold text-slate-500">
              Regu 2 & Regu 1 • Shift Pagi
            </span>
          </div>

          {/* Daftar Personil dengan Warna Khas Masing-Masing */}
          <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
            {initialPersonnelList.map((p) => {
              const isSelected = p.id === selectedPersonnel.id;
              return (
                <div
                  key={p.id}
                  onClick={() => handleSelectAndSolo(p)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    isSelected
                      ? "bg-slate-900 text-white shadow-md border-slate-900 ring-2 ring-amber-400/30"
                      : "bg-white hover:bg-slate-50 border-slate-200/80 shadow-2xs hover:scale-[1.01]"
                  }`}
                  style={{ borderLeftWidth: "4px", borderLeftColor: p.color }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-10 h-10 rounded-2xl flex items-center justify-center font-black text-xs shrink-0 shadow-xs"
                      style={{
                        backgroundColor: p.color,
                        color: p.color === "#F59E0B" ? "#0F172A" : "#FFFFFF",
                      }}
                    >
                      {p.avatarInitials}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-black truncate">{p.name}</h4>
                        <span
                          className={`text-[9px] font-extrabold px-1.5 py-0.2 rounded-full uppercase ${
                            isSelected
                              ? "bg-slate-800 text-slate-300"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {p.teamName}
                        </span>
                      </div>
                      <p
                        className={`text-[10px] truncate ${
                          isSelected ? "text-slate-300" : "text-slate-400"
                        }`}
                      >
                        {p.nextTilok || p.postName}
                      </p>
                      <div className="flex items-center gap-2 text-[10px] mt-1">
                        <span
                          className={`font-extrabold flex items-center gap-0.5 ${
                            p.speed > 5 ? "text-emerald-500" : "text-slate-400"
                          }`}
                        >
                          <Gauge className="w-3 h-3" />
                          {p.speed} km/h
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-0.5">
                          <Battery className="w-3 h-3 text-emerald-500" />
                          {p.battery}%
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Tombol Fokus Petugas */}
                  <div className="shrink-0 text-right">
                    <span
                      className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full inline-block mb-1 ${
                        p.status === "penindakan"
                          ? "bg-rose-500/20 text-rose-500 border border-rose-500/30"
                          : p.status === "patroli"
                          ? "bg-emerald-500/20 text-emerald-500 border border-emerald-500/30"
                          : "bg-blue-500/20 text-blue-500 border border-blue-500/30"
                      }`}
                    >
                      {p.status.toUpperCase()}
                    </span>
                    <span
                      className={`text-[10px] font-bold block flex items-center gap-0.5 ${
                        isSelected ? "text-amber-400" : "text-slate-400"
                      }`}
                    >
                      Fokus ↗
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* =========================================================================
            TAMPILAN B: MODE FOKUS DETAIL 1 PETUGAS (SOLO COCKPIT HUD)
        ========================================================================== */
        <div className="space-y-4 animate-fade-in">
          {/* Tombol Kembali ke Pantau Multi */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => {
                setViewTab("multi");
                if (onToggleFollowMode) onToggleFollowMode(false);
              }}
              className="text-xs font-black text-slate-600 hover:text-slate-900 flex items-center gap-1 cursor-pointer transition-colors"
            >
              <span>← Kembali ke Pantau Multi</span>
            </button>
            <span
              className={`text-xs font-bold px-3 py-0.5 rounded-full border flex items-center gap-1.5 ${
                selectedPersonnel.status === "penindakan"
                  ? "bg-rose-50 text-rose-600 border-rose-100"
                  : selectedPersonnel.status === "patroli"
                  ? "bg-blue-50 text-blue-600 border-blue-100 animate-pulse-emerald"
                  : "bg-emerald-50 text-emerald-600 border-emerald-100"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  selectedPersonnel.status === "penindakan"
                    ? "bg-rose-600"
                    : selectedPersonnel.status === "patroli"
                    ? "bg-blue-600 animate-pulse"
                    : "bg-emerald-600"
                }`}
              ></span>
              {selectedPersonnel.status.toUpperCase()}
            </span>
          </div>

          {/* Tombol Kunci Kamera & Follow Mode Petugas */}
          {onToggleFollowMode && (
            <button
              onClick={() => onToggleFollowMode(!isFollowMode)}
              className={`w-full py-2.5 px-4 rounded-2xl text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs ${
                isFollowMode
                  ? "bg-[#FACC15] text-[#0F172A] ring-2 ring-[#0F172A]/10 hover:bg-amber-400"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200"
              }`}
            >
              {isFollowMode ? (
                <>
                  <Lock className="w-3.5 h-3.5" />
                  <span>Kamera Terkunci pada {selectedPersonnel.name.split(" ")[0]} (Follow On)</span>
                </>
              ) : (
                <>
                  <Unlock className="w-3.5 h-3.5 text-slate-500" />
                  <span>Klik untuk Kunci Kamera (Ikuti Pergerakan)</span>
                </>
              )}
            </button>
          )}

          {/* Detail Kartu Petugas Terpilih (Shipora Officer Card) */}
          <div
            className="p-4 rounded-2xl bg-slate-50 border space-y-3"
            style={{ borderLeftWidth: "4px", borderLeftColor: selectedPersonnel.color }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center font-extrabold text-sm ring-2 ring-white shadow-xs"
                    style={{
                      backgroundColor: selectedPersonnel.color,
                      color: selectedPersonnel.color === "#F59E0B" ? "#0F172A" : "#FFFFFF",
                    }}
                  >
                    {selectedPersonnel.avatarInitials}
                  </div>
                  <span className="w-3.5 h-3.5 rounded-full bg-emerald-500 ring-2 ring-white absolute bottom-0 right-0 animate-pulse"></span>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-extrabold text-slate-900">{selectedPersonnel.name}</h3>
                  </div>
                  <p className="text-[11px] text-slate-500 font-medium">
                    NIP: {selectedPersonnel.nip} • {selectedPersonnel.roleTitle}
                  </p>
                  <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-0.5">
                    <span className="flex items-center gap-1">
                      <Car className="w-3 h-3 text-slate-500" />
                      {selectedPersonnel.vehicleName || "Mobil Patroli"}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-500" />
                      {selectedPersonnel.checkInTime || "08:03 WIB"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Live Metrics: Speedometer, Baterai, GPS Anti-Mock, dan Arah Haluan */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-white p-2.5 rounded-xl border border-slate-200/60 text-center text-xs">
              <div>
                <div className="font-extrabold text-slate-900 flex items-center justify-center gap-1">
                  <Gauge className="w-3.5 h-3.5 text-blue-500" />
                  {selectedPersonnel.speed} <span className="text-[9px] font-normal">km/h</span>
                </div>
                <div className="text-[10px] text-slate-400 font-medium">Kecepatan</div>
              </div>

              <div className="border-l border-slate-100 sm:border-r">
                <div className="font-extrabold text-slate-900 flex items-center justify-center gap-1">
                  <Battery className="w-3.5 h-3.5 text-emerald-500" />
                  {selectedPersonnel.battery}%
                </div>
                <div className="text-[10px] text-slate-400 font-medium">Daya HP</div>
              </div>

              <div className="border-t sm:border-t-0 pt-1 sm:pt-0">
                <div className="font-extrabold text-slate-900 flex items-center justify-center gap-1">
                  <Compass className="w-3.5 h-3.5 text-amber-500" />
                  {selectedPersonnel.bearing || 142}°
                </div>
                <div className="text-[10px] text-slate-400 font-medium truncate">
                  {selectedPersonnel.headingText?.split(" ")[0] || "Tenggara"}
                </div>
              </div>

              <div className="border-t sm:border-t-0 border-l border-slate-100 pt-1 sm:pt-0">
                <div className="font-extrabold text-emerald-600 flex items-center justify-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  Valid
                </div>
                <div className="text-[10px] text-slate-400 font-medium">Anti-Mock GPS</div>
              </div>
            </div>

            {/* Target Tilok Patroli Selanjutnya */}
            <div className="bg-amber-50/80 p-2.5 rounded-xl border border-amber-200/80 text-xs flex items-center justify-between">
              <div className="min-w-0 pr-2">
                <span className="text-[10px] font-bold text-amber-800 block">Sasaran Tilok Selanjutnya:</span>
                <span className="font-extrabold text-amber-950 truncate block mt-0.5">
                  {selectedPersonnel.nextTilok || "Pasar Baru Indramayu (Jl. Sudirman)"}
                </span>
              </div>
              <span className="text-[10px] font-black bg-white px-2 py-1 rounded-lg border border-amber-200 text-amber-900 shrink-0">
                {selectedPersonnel.totalDistanceTodayKm || 14.8} km
              </span>
            </div>

            {/* Dual Action Buttons: Panggil Petugas & Kirim Disposisi */}
            <div className="grid grid-cols-2 gap-2">
              <a
                href={`tel:${selectedPersonnel.phone || "08123456789"}`}
                className="bg-white hover:bg-slate-100 text-slate-800 font-extrabold text-xs py-2.5 px-3 rounded-xl border border-slate-200/80 transition-all flex items-center justify-center gap-1.5 shadow-2xs hover:scale-102 active:scale-98"
              >
                <Phone className="w-3.5 h-3.5 text-emerald-600" />
                <span>Panggil Petugas</span>
              </a>

              <button
                onClick={() => setIsDisposisiOpen(!isDisposisiOpen)}
                className="bg-slate-900 hover:bg-slate-800 text-[#FACC15] font-extrabold text-xs py-2.5 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs active:scale-98"
              >
                <Radio className="w-3.5 h-3.5" />
                <span>Kirim Instruksi</span>
              </button>
            </div>

            {/* Form Input Disposisi Cepat */}
            {isDisposisiOpen && (
              <form onSubmit={handleSendDisposisi} className="space-y-2 pt-2 border-t border-slate-200/80 animate-fade-in">
                <textarea
                  value={disposisiText}
                  onChange={(e) => setDisposisiText(e.target.value)}
                  placeholder="Ketik instruksi mendesak (misal: 'Segera meluncur ke Tilok Pasar Baru, ada aduan PKL')..."
                  rows={2}
                  className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-xs text-slate-800 focus:outline-none focus:border-amber-400 resize-none shadow-xs"
                />
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400">
                    Pesan akan dikirim langsung via push notifikasi HP.
                  </span>
                  <button
                    type="submit"
                    disabled={disposisiSent}
                    className="bg-[#FACC15] hover:bg-[#EAB308] text-slate-950 font-black text-xs px-3.5 py-1.5 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
                  >
                    {disposisiSent ? (
                      <>
                        <Check className="w-3 h-3 stroke-[3]" />
                        <span>Terkirim!</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-3 h-3" />
                        <span>Kirim</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Stepper Tilok Checkpoints */}
          <div className="py-2 border-b border-slate-100">
            <div className="flex items-center justify-between text-center relative">
              <div className="absolute top-3.5 left-6 right-6 h-0.5 bg-slate-100 -z-0"></div>
              <div className="absolute top-3.5 left-6 w-2/3 h-0.5 bg-[#FACC15] -z-0 transition-all duration-700"></div>

              <div className="relative z-10 flex flex-col items-center gap-1">
                <div className="w-7 h-7 rounded-full bg-emerald-500 text-white flex items-center justify-center text-xs shadow-xs">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
                <span className="text-[10px] font-bold text-slate-700">Pendopo</span>
              </div>

              <div className="relative z-10 flex flex-col items-center gap-1">
                <div className="w-7 h-7 rounded-full bg-[#FACC15] text-slate-900 font-extrabold flex items-center justify-center text-xs shadow-xs ring-4 ring-[#FACC15]/20 animate-pulse-gold">
                  <MapPin className="w-3.5 h-3.5 stroke-[2.5]" />
                </div>
                <span className="text-[10px] font-bold text-slate-900">Cimanuk</span>
              </div>

              <div className="relative z-10 flex flex-col items-center gap-1">
                <div className="w-7 h-7 rounded-full bg-white border-2 border-[#FACC15] text-slate-800 font-bold flex items-center justify-center text-xs">
                  3
                </div>
                <span className="text-[10px] font-semibold text-slate-500">Pasar Baru</span>
              </div>

              <div className="relative z-10 flex flex-col items-center gap-1">
                <div className="w-7 h-7 rounded-full bg-slate-100 text-slate-400 font-bold flex items-center justify-center text-xs">
                  4
                </div>
                <span className="text-[10px] font-semibold text-slate-400">Simpang 5</span>
              </div>
            </div>
          </div>

          {/* Laporan Khusus Kejadian di Tilok */}
          <div className="p-3.5 bg-rose-50/50 rounded-2xl border border-rose-100 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-slate-900 flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5 text-rose-500" />
                Laporan: Penertiban PKL Pasar Baru
              </span>
              <span className="text-[10px] font-bold text-rose-600 bg-rose-100/80 px-2 py-0.5 rounded-full">
                Tuntas
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              Terlapor: Bpk. Anwar • Diberikan himbauan humanis relokasi dari trotoar.
            </p>
            <button
              onClick={onOpenReportModal}
              className="w-full bg-[#FACC15] hover:bg-[#EAB308] text-[#0F172A] font-extrabold text-xs py-2 rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-98"
            >
              <span>Buka Foto Dokumentasi Geotag</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
