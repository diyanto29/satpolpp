"use client";

import React, { useState } from "react";
import {
  X,
  Calendar,
  Plus,
  Users,
  Clock,
  MapPin,
  CheckCircle,
  Loader2,
  Shield,
  FileText,
  Sparkles,
  Target,
  CheckSquare,
  Square,
} from "lucide-react";
import { insertSchedule } from "@/lib/supabase/services";
import SearchableSelect from "@/components/ui/SearchableSelect";

/**
 * ============================================================================
 * [SKRIPSI - BAB 3 & 4] KOMPONEN MODAL INPUT JADWAL ROSTER DINAS (MANUAL)
 * ============================================================================
 * Menyediakan antarmuka luas (Generous 2-Column Split View) untuk menginput
 * atau memplot penugasan harian regu ke posko penjagaan tertentu.
 *
 * Dirancang dengan lebar luas (max-w-4xl) agar seluruh bidang isian,
 * dropdown 8 regu, shift jam dinas, dan info geofence terlihat utuh tanpa terpotong.
 */

interface ScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScheduleCreated?: () => void;
}

const scheduleTeamOptions = [
  { value: "1", label: "Regu 1 (6 Personil)", description: "Danru Bripka Hendra • Wilayah Indramayu Kota", badge: "6 Anggota" },
  { value: "2", label: "Regu 2 (5 Personil)", description: "Danru Bripka Dedi • Wilayah Indramayu Kota", badge: "5 Anggota" },
  { value: "3", label: "Regu 3 (5 Personil)", description: "Danru Bripka Agus • Wilayah Sindang & Pasekan", badge: "5 Anggota" },
  { value: "4", label: "Regu 4 (5 Personil)", description: "Danru Bripka Joko • Wilayah Balongan & Juntinyuat", badge: "5 Anggota" },
  { value: "5", label: "Regu 5 (6 Personil)", description: "Danru Bripka Rian • Wilayah Jatibarang & Sliyeg", badge: "6 Anggota" },
  { value: "6", label: "Regu 6 (5 Personil)", description: "Danru Bripka Toni • Wilayah Lohbener & Cantigi", badge: "5 Anggota" },
  { value: "7", label: "Regu 7 (5 Personil)", description: "Danru Bripka Arif • Wilayah Losarang & Kandanghaur", badge: "5 Anggota" },
  { value: "8", label: "Regu 8 (6 Personil)", description: "Danru Bripka Wahyu • Wilayah Haurgeulis & Patrol", badge: "6 Anggota" },
];

const shiftOptions = [
  { value: "1", label: "Shift Pagi (08:00 - 20:00 WIB)", description: "Piket Dinas Siang 12 Jam (Apel Kesiapan 07:30)", badge: "Pagi 12 Jam" },
  { value: "2", label: "Shift Malam (20:00 - 08:00 WIB)", description: "Piket Dinas Malam 12 Jam (Apel Serah Terima 19:30)", badge: "Malam 12 Jam" },
];

const postOptions = [
  { value: "1", label: "Pos Pendopo Indramayu", description: "Kediaman Dinas Bupati & Pengamanan Ring 1 Alun-Alun", badge: "Radius 150m" },
  { value: "2", label: "Pos Mako Satpol PP", description: "Markas Komando Satpol PP Jl. RA Kartini Margadadi", badge: "Radius 150m" },
];

const sectorCheckpoints = [
  { id: 1, name: "Tilok 1: Taman Cimanuk", sectorId: 1, sectorName: "Sektor Pos Pendopo", desc: "Area publik Kali Cimanuk & kuliner", radius: 60, priority: "Tinggi", badgeBg: "bg-rose-100 text-rose-800" },
  { id: 2, name: "Tilok 2: Pasar Baru Indramayu", sectorId: 1, sectorName: "Sektor Pos Pendopo", desc: "Pantauan PKL trotoar Jl. Sudirman", radius: 80, priority: "Sedang", badgeBg: "bg-amber-100 text-amber-800" },
  { id: 3, name: "Tilok 3: Sport Centre Singalodra", sectorId: 2, sectorName: "Sektor Pos Mako", desc: "Pusat olahraga & keramaian pemuda", radius: 70, priority: "Sedang", badgeBg: "bg-blue-100 text-blue-800" },
  { id: 4, name: "Tilok 4: Bundaran Simpang Lima", sectorId: 2, sectorName: "Sektor Pos Mako", desc: "Tugu Mangga, reklame liar & trantibum", radius: 70, priority: "Tinggi", badgeBg: "bg-rose-100 text-rose-800" },
];

export default function ScheduleModal({ isOpen, onClose, onScheduleCreated }: ScheduleModalProps) {
  const [selectedDate, setSelectedDate] = useState("2026-11-14");
  const [selectedTeam, setSelectedTeam] = useState("1");
  const [selectedShift, setSelectedShift] = useState("1");
  const [selectedPost, setSelectedPost] = useState("1");
  const [selectedTiloks, setSelectedTiloks] = useState<number[]>([1, 2]);
  const [notes, setNotes] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  if (!isOpen) return null;

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      setIsSuccess(false);
      onClose();
    }, 200);
  };

  const handlePostChange = (newPostVal: string) => {
    setSelectedPost(newPostVal);
    if (newPostVal === "1") {
      setSelectedTiloks([1, 2]);
    } else {
      setSelectedTiloks([3, 4]);
    }
  };

  const toggleTilok = (id: number) => {
    setSelectedTiloks((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const activeTilokNames = sectorCheckpoints
      .filter((t) => selectedTiloks.includes(t.id))
      .map((t) => t.name)
      .join(", ");

    const formattedNotes = notes.trim()
      ? `[Target Patroli: ${activeTilokNames || "Area Bebas"}] ${notes.trim()}`
      : selectedPost === "1"
      ? `Piket Pos Pendopo & Patroli Tilok: ${activeTilokNames || "Taman Cimanuk, Pasar Baru"}`
      : `Siaga Pos Mako & Patroli Sektor Mako: ${activeTilokNames || "Sport Centre, Simpang Lima"}`;

    try {
      await insertSchedule({
        schedule_date: selectedDate,
        team_id: parseInt(selectedTeam),
        shift_id: parseInt(selectedShift),
        post_location_id: parseInt(selectedPost),
        notes: formattedNotes,
      });
      if (onScheduleCreated) {
        onScheduleCreated();
      }
    } catch (err) {
      console.warn("Gagal simpan jadwal:", err);
    } finally {
      setIsLoading(false);
    }

    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      handleClose();
    }, 1200);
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
        className={`bg-white rounded-3xl max-w-4xl w-full max-h-[min(94vh,850px)] flex flex-col my-auto shadow-2xl border border-slate-100 relative overflow-hidden ${
          isClosing ? "animate-modal-out" : "animate-modal-pop"
        }`}
      >
        {/* =========================================================================
            HEADER MODAL (SHIPORA SLATE & GOLD)
        ========================================================================== */}
        <div className="bg-[#0F172A] px-7 py-5 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#FACC15] flex items-center justify-center text-slate-950 font-black shadow-sm shrink-0">
              <Calendar className="w-6 h-6 text-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-extrabold text-white">
                  Input Jadwal Roster Piket Dinas
                </h2>
                <span className="text-[10px] bg-[#FACC15] text-slate-950 font-black px-2.5 py-0.5 rounded-full">
                  Regu Penjagaan
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Plotting penugasan regu operasional ke Pos Pendopo atau Pos Mako Satpol PP Indramayu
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

        {/* =========================================================================
            BODY CONTENT (LUAS 2 KOLOM SPLIT VIEW)
        ========================================================================== */}
        {isSuccess ? (
          <div className="py-16 flex flex-col items-center justify-center text-center p-6 space-y-3 animate-fade-in flex-1">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center animate-check-pop shadow-sm">
              <CheckCircle className="w-10 h-10" />
            </div>
            <h3 className="text-lg font-black text-slate-900">
              Jadwal Dinas Berhasil Diterbitkan!
            </h3>
            <p className="text-xs text-slate-500 max-w-md">
              Regu terkait sekarang dapat melakukan presensi check-in GPS pada aplikasi Android mobile saat jendela waktu shift terbuka.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 sm:p-7 space-y-5 overflow-y-auto flex-1 min-h-0 scrollbar-thin">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* =====================================================================
                  KOLOM KIRI (6 KOLOM DESKTOP): TANGGAL & PILIHAN REGU
              ====================================================================== */}
              <div className="md:col-span-6 space-y-4">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-amber-500" />
                  1. Waktu & Regu Penugasan
                </span>

                {/* Tanggal Dinas */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    Tanggal Dinas Piket <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5 text-xs text-slate-800 font-bold focus:outline-none focus:border-amber-400 focus:bg-white transition-all cursor-pointer"
                    required
                  />
                </div>

                {/* Pilihan Regu Operasional */}
                <div className="space-y-1.5">
                  <SearchableSelect
                    label="Pilih Regu Operasional"
                    required
                    searchPlaceholder="Ketik nama regu atau Danru..."
                    value={selectedTeam}
                    onChange={(val) => setSelectedTeam(String(val))}
                    options={scheduleTeamOptions}
                  />
                </div>

                {/* Catatan Instruksi Khusus */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    Catatan Instruksi / Rute Patroli
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Contoh: Fokus pemantauan trantibum di kawasan Alun-Alun dan Pasar Baru Indramayu..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5 text-xs text-slate-800 font-medium focus:outline-none focus:border-amber-400 focus:bg-white transition-all"
                  />
                </div>
              </div>

              {/* =====================================================================
                  KOLOM KANAN (6 KOLOM DESKTOP): SHIFT, POSKO & INFO GEOFENCE
              ====================================================================== */}
              <div className="md:col-span-6 space-y-4">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-blue-500" />
                  2. Shift & Posko Penjagaan
                </span>

                {/* Shift Dinas */}
                <div className="space-y-1.5">
                  <SearchableSelect
                    label="Pilih Shift Jam Dinas"
                    required
                    searchPlaceholder="Cari shift pagi atau malam..."
                    value={selectedShift}
                    onChange={(val) => setSelectedShift(String(val))}
                    options={shiftOptions}
                  />
                </div>

                {/* Penempatan Posko */}
                <div className="space-y-1.5">
                  <SearchableSelect
                    label="Pilih Posko Penempatan"
                    required
                    searchPlaceholder="Cari posko penjagaan..."
                    value={selectedPost}
                    onChange={(val) => handlePostChange(String(val))}
                    options={postOptions}
                  />
                </div>

                {/* Dynamic Sector Patrol Checkpoints Checklist */}
                <div className="p-3.5 bg-slate-50 border border-slate-200/90 rounded-2xl space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 flex items-center gap-1.5 text-xs">
                      <Target className="w-3.5 h-3.5 text-amber-600" />
                      Target Tilok Wajib Patroli Regu
                    </span>
                    <span className="text-[10px] font-black bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full">
                      Zonasi Sektor Terhubung
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500 leading-snug">
                    Pilih titik lokasi patroli yang ditugaskan ke regu ini selama shift dinas berlangsung:
                  </p>
                  <div className="space-y-1.5 pt-0.5">
                    {sectorCheckpoints.map((t) => {
                      const isPostMatch = t.sectorId === Number(selectedPost);
                      const isChecked = selectedTiloks.includes(t.id);
                      return (
                        <div
                          key={t.id}
                          onClick={() => toggleTilok(t.id)}
                          className={`p-2.5 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${
                            isChecked
                              ? "bg-white border-amber-300 shadow-2xs"
                              : "bg-slate-100/60 border-slate-200 opacity-60 hover:opacity-100"
                          } ${!isPostMatch ? "border-dashed" : ""}`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            {isChecked ? (
                              <CheckSquare className="w-4 h-4 text-amber-600 shrink-0" />
                            ) : (
                              <Square className="w-4 h-4 text-slate-400 shrink-0" />
                            )}
                            <div className="min-w-0">
                              <div className="font-extrabold text-slate-900 text-xs flex items-center gap-1.5">
                                <span className="truncate">{t.name}</span>
                                {isPostMatch && (
                                  <span className="text-[9px] bg-slate-900 text-[#FACC15] font-black px-1.5 py-0.2 rounded-md shrink-0">
                                    Sektor Ini
                                  </span>
                                )}
                              </div>
                              <div className="text-[10px] text-slate-500 truncate">{t.desc}</div>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0 ml-2">
                            <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded-md ${t.badgeBg}`}>
                              {t.priority}
                            </span>
                            <span className="text-[9px] font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded-md">
                              {t.radius}m
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Kartu Informasi Standar Operasional Kedinasan */}
                <div className="p-4 bg-amber-50/80 border border-amber-200/80 rounded-2xl space-y-2 text-xs text-amber-950">
                  <div className="font-extrabold flex items-center gap-1.5">
                    <Shield className="w-4 h-4 text-amber-700" />
                    <span>Validasi Geofence Mobile Android:</span>
                  </div>
                  <p className="text-[11px] text-amber-900 leading-relaxed">
                    Petugas di dalam regu ini hanya dapat melakukan <b>Check-in Presensi GPS</b> jika berada dalam radius <b>150 meter</b> dari titik posko yang dipilih pada rentang jam dinas aktif.
                  </p>
                </div>
              </div>
            </div>

            {/* =====================================================================
                ACTIONS (STICKY BOTTOM)
            ====================================================================== */}
            <div className="pt-3 flex items-center justify-end gap-3 shrink-0 sticky bottom-0 bg-white/95 backdrop-blur-xs py-2 border-t border-slate-100">
              <button
                type="button"
                onClick={handleClose}
                className="px-5 py-2.5 rounded-2xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-all cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="bg-[#0F172A] hover:bg-slate-800 text-[#FACC15] font-black text-xs px-7 py-2.5 rounded-2xl flex items-center gap-2 shadow-sm transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer disabled:opacity-50"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#FACC15]" />
                ) : (
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                )}
                <span>{isLoading ? "Menyimpan ke Supabase..." : "Simpan Jadwal Roster"}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
