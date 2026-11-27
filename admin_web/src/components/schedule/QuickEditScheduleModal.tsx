"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  Clock,
  MapPin,
  Users,
  Calendar,
  AlertCircle,
  Trash2,
  ArrowLeftRight,
  Check,
  Target,
  CheckSquare,
  Square,
  Shield,
} from "lucide-react";
import {
  updateSchedule,
  deleteSchedule,
  insertSchedule,
} from "@/lib/supabase/services";
import { Schedule } from "@/types/database";

/**
 * ============================================================================
 * [SKRIPSI - BAB 3 & 4] KOMPONEN MODAL EDIT CEPAT & TUKAR JADWAL (SWAP SHIFT)
 * ============================================================================
 * Memfasilitasi fleksibilitas operasional jika terjadi kejadian tak terduga
 * (kontingensi), seperti personil sakit, apel siaga khusus, atau pergantian regu.
 *
 * Mendukung 3 Operasi Mutasi Data:
 *   1. Update: Mengubah Shift / Posko penugasan.
 *   2. Swap: Menukar jadwal antara 2 regu pada hari yang sama.
 *   3. Delete: Menyetel status menjadi "Lepas Piket / Off" (menghapus slot dinas).
 */

const sectorCheckpoints = [
  { id: 1, name: "Tilok 1: Taman Cimanuk", sectorId: 1, sectorName: "Sektor Pos Pendopo", desc: "Area publik Kali Cimanuk & kuliner", radius: 60, priority: "Tinggi", badgeBg: "bg-rose-100 text-rose-800" },
  { id: 2, name: "Tilok 2: Pasar Baru Indramayu", sectorId: 1, sectorName: "Sektor Pos Pendopo", desc: "Pantauan PKL trotoar Jl. Sudirman", radius: 80, priority: "Sedang", badgeBg: "bg-amber-100 text-amber-800" },
  { id: 3, name: "Tilok 3: Sport Centre Singalodra", sectorId: 2, sectorName: "Sektor Pos Mako", desc: "Pusat olahraga & keramaian pemuda", radius: 70, priority: "Sedang", badgeBg: "bg-blue-100 text-blue-800" },
  { id: 4, name: "Tilok 4: Bundaran Simpang Lima", sectorId: 2, sectorName: "Sektor Pos Mako", desc: "Tugu Mangga, reklame liar & trantibum", radius: 70, priority: "Tinggi", badgeBg: "bg-rose-100 text-rose-800" },
];

interface QuickEditScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  dateStr: string;
  teamId: number;
  existingSchedule?: Schedule | null;
  allSchedulesOnDate: Schedule[];
  onSuccess: () => void;
}

export default function QuickEditScheduleModal({
  isOpen,
  onClose,
  dateStr,
  teamId,
  existingSchedule,
  allSchedulesOnDate,
  onSuccess,
}: QuickEditScheduleModalProps) {
  const [shiftId, setShiftId] = useState<number>(existingSchedule?.shift_id || 1);
  const [postId, setPostId] = useState<number>(existingSchedule?.post_location_id || 1);
  const [selectedTiloks, setSelectedTiloks] = useState<number[]>([1, 2]);
  const [notes, setNotes] = useState<string>("");
  const [targetSwapTeamId, setTargetSwapTeamId] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<"edit" | "swap">("edit");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    if (existingSchedule) {
      setShiftId(existingSchedule.shift_id);
      setPostId(existingSchedule.post_location_id);
      
      const existingNotes = existingSchedule.notes || "";
      const matchedTilokIds: number[] = [];
      if (existingNotes.includes("Taman Cimanuk")) matchedTilokIds.push(1);
      if (existingNotes.includes("Pasar Baru")) matchedTilokIds.push(2);
      if (existingNotes.includes("Sport Centre")) matchedTilokIds.push(3);
      if (existingNotes.includes("Simpang Lima")) matchedTilokIds.push(4);

      if (matchedTilokIds.length > 0) {
        setSelectedTiloks(matchedTilokIds);
      } else {
        setSelectedTiloks(existingSchedule.post_location_id === 2 ? [3, 4] : [1, 2]);
      }

      // Bersihkan prefix [Target Patroli: ...] untuk input form manual
      const cleanNotes = existingNotes.replace(/^\[Target Patroli:.*?\]\s*/, "");
      setNotes(cleanNotes);
    } else {
      setShiftId(1);
      const defaultPost = teamId % 2 === 0 ? 2 : 1;
      setPostId(defaultPost);
      setSelectedTiloks(defaultPost === 2 ? [3, 4] : [1, 2]);
      setNotes("");
    }
    setTargetSwapTeamId(0);
    setErrorMsg(null);
    setIsClosing(false);
  }, [existingSchedule, dateStr, teamId, isOpen]);

  if (!isOpen) return null;

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      onClose();
    }, 200);
  };

  const handlePostChange = (newPostId: number) => {
    setPostId(newPostId);
    if (newPostId === 1) {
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

  // Simpan perubahan shift, posko, dan target tilok
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    const activeTilokNames = sectorCheckpoints
      .filter((t) => selectedTiloks.includes(t.id))
      .map((t) => t.name)
      .join(", ");

    const cleanCustomNotes = notes.trim();
    const formattedNotes = cleanCustomNotes
      ? `[Target Patroli: ${activeTilokNames || "Area Bebas"}] ${cleanCustomNotes}`
      : `[Target Patroli: ${activeTilokNames || "Area Sektor Terkait"}] Piket ${postId === 1 ? "Pos Pendopo" : "Pos Mako"} & Patroli Terjadwal`;

    try {
      if (existingSchedule) {
        // Update jadwal yang sudah ada
        const res = await updateSchedule(existingSchedule.id, {
          shift_id: shiftId,
          post_location_id: postId,
          notes: formattedNotes,
        });
        if (res.error) throw new Error(res.error);
      } else {
        // Buat jadwal baru untuk regu ini pada tanggal tersebut
        await insertSchedule({
          schedule_date: dateStr,
          team_id: teamId,
          shift_id: shiftId,
          post_location_id: postId,
          notes: formattedNotes,
        });
      }

      onSuccess();
      handleClose();
    } catch (err: any) {
      setErrorMsg(err?.message || "Gagal menyimpan jadwal.");
    } finally {
      setLoading(false);
    }
  };

  // Hapus jadwal (Menjadikan regu Lepas Piket / Off)
  const handleDelete = async () => {
    if (!existingSchedule) return;
    setLoading(true);
    try {
      await deleteSchedule(existingSchedule.id);
      onSuccess();
      handleClose();
    } catch (err: any) {
      setErrorMsg(err?.message || "Gagal menghapus jadwal.");
    } finally {
      setLoading(false);
    }
  };

  // Tukar jadwal dengan regu lain pada tanggal yang sama
  const handleSwap = async () => {
    if (!targetSwapTeamId || targetSwapTeamId === 0) return;
    setLoading(true);
    setErrorMsg(null);

    try {
      const targetSchedule = allSchedulesOnDate.find((s) => s.team_id === targetSwapTeamId);

      if (existingSchedule && targetSchedule) {
        // Kedua regu punya jadwal: tukar shift dan posko
        await Promise.all([
          updateSchedule(existingSchedule.id, {
            team_id: targetSwapTeamId,
          }),
          updateSchedule(targetSchedule.id, {
            team_id: teamId,
          }),
        ]);
      } else if (existingSchedule && !targetSchedule) {
        // Regu saat ini dinas, regu target sedang Off: pindahkan jadwal ke target
        await updateSchedule(existingSchedule.id, {
          team_id: targetSwapTeamId,
        });
      }

      onSuccess();
      handleClose();
    } catch (err: any) {
      setErrorMsg(err?.message || "Gagal menukar jadwal regu.");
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
        className={`bg-white rounded-3xl shadow-2xl max-w-lg w-full max-h-[min(92vh,700px)] flex flex-col my-auto border border-slate-100 relative overflow-hidden ${
          isClosing ? "animate-modal-out" : "animate-modal-pop"
        }`}
      >
        {/* Header */}
        <div className="bg-[#0F172A] px-6 py-4.5 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#FACC15] flex items-center justify-center text-slate-950 font-black shadow-sm">
              <Users className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-extrabold text-white">
                  Pengaturan Jadwal Regu {teamId}
                </h3>
                <span className="text-[10px] bg-slate-800 text-amber-300 font-mono px-2 py-0.5 rounded-full border border-slate-700">
                  {dateStr}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Pilih shift, posko penugasan, atau tukar tugas dengan regu lain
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

        {/* Tab Selector: Edit vs Swap */}
        <div className="flex border-b border-slate-100 bg-slate-50/70 p-1.5 px-4 gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab("edit")}
            className={`flex-1 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              activeTab === "edit"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-500 hover:bg-slate-200/50"
            }`}
          >
            Ubah Shift & Posko
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("swap")}
            className={`flex-1 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === "swap"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-500 hover:bg-slate-200/50"
            }`}
          >
            <ArrowLeftRight className="w-3.5 h-3.5 text-amber-600" />
            <span>Tukar Shift (Swap)</span>
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6 space-y-4.5 overflow-y-auto flex-1 min-h-0 scrollbar-thin">
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl flex items-center gap-2 text-xs text-rose-700">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {activeTab === "edit" ? (
            <form onSubmit={handleSave} className="space-y-4">
              {/* Pilihan Shift */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-amber-500" />
                  Pilih Shift Jam Dinas
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setShiftId(1)}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      shiftId === 1
                        ? "bg-amber-50/80 border-amber-400 ring-2 ring-amber-300/40 text-amber-950 font-black shadow-xs"
                        : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 font-medium"
                    }`}
                  >
                    <span className="block text-xs">Shift Pagi</span>
                    <span className="text-[10px] text-slate-400 font-mono">08:00 - 20:00 WIB</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShiftId(2)}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      shiftId === 2
                        ? "bg-blue-50/80 border-blue-400 ring-2 ring-blue-300/40 text-blue-950 font-black shadow-xs"
                        : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 font-medium"
                    }`}
                  >
                    <span className="block text-xs">Shift Malam</span>
                    <span className="text-[10px] text-slate-400 font-mono">20:00 - 08:00 WIB</span>
                  </button>
                </div>
              </div>

              {/* Pilihan Posko */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-blue-500" />
                  Pilih Posko Penempatan
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handlePostChange(1)}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      postId === 1
                        ? "bg-slate-900 border-slate-900 text-white font-black shadow-xs"
                        : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 font-medium"
                    }`}
                  >
                    <span className="block text-xs">Pos Pendopo</span>
                    <span className="text-[10px] text-slate-400">Rumah Dinas Bupati (Sektor A)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handlePostChange(2)}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      postId === 2
                        ? "bg-slate-900 border-slate-900 text-white font-black shadow-xs"
                        : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 font-medium"
                    }`}
                  >
                    <span className="block text-xs">Pos Mako</span>
                    <span className="text-[10px] text-slate-400">Markas Komando (Sektor B)</span>
                  </button>
                </div>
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
                  Centang sasaran patroli yang ditugaskan ke Regu {teamId} pada tanggal {dateStr}:
                </p>
                <div className="space-y-1.5 pt-0.5">
                  {sectorCheckpoints.map((t) => {
                    const isPostMatch = t.sectorId === postId;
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

              {/* Catatan Dinas */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Catatan Tugas / Rute</label>
                <input
                  type="text"
                  placeholder="Misal: Patroli titik Alun-alun & Pasar Baru"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-medium focus:outline-none focus:border-amber-400 focus:bg-white transition-all"
                />
              </div>

              {/* Tombol Simpan & Hapus */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                {existingSchedule ? (
                  <button
                    type="button"
                    onClick={handleDelete}
                    disabled={loading}
                    className="flex items-center gap-1.5 text-xs font-bold text-rose-600 hover:text-rose-800 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Jadikan Lepas Piket (Off)</span>
                  </button>
                ) : (
                  <span />
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-all cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="bg-[#0F172A] hover:bg-slate-800 text-[#FACC15] font-black text-xs px-5 py-2 rounded-xl transition-all cursor-pointer disabled:opacity-50"
                  >
                    {loading ? "Menyimpan..." : "Simpan Jadwal"}
                  </button>
                </div>
              </div>
            </form>
          ) : (
            /* TAB SWAP / TUKAR JADWAL */
            <div className="space-y-4">
              <div className="p-3.5 bg-blue-50/70 border border-blue-200/80 rounded-2xl text-xs text-blue-900 leading-relaxed">
                ℹ️ <b>Fitur Tukar Jadwal:</b> Pilih regu lain yang ingin Anda tukar jadwal dinasnya dengan <b>Regu {teamId}</b> pada tanggal <b>{dateStr}</b>.
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700">
                  Tukar Penugasan dengan:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[1, 2, 3, 4, 5, 6, 7, 8]
                    .filter((id) => id !== teamId)
                    .map((otherTeamId) => {
                      const otherSchedule = allSchedulesOnDate.find((s) => s.team_id === otherTeamId);
                      const isSelected = targetSwapTeamId === otherTeamId;

                      return (
                        <button
                          key={otherTeamId}
                          type="button"
                          onClick={() => setTargetSwapTeamId(otherTeamId)}
                          className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                            isSelected
                              ? "bg-amber-100/90 border-[#FACC15] ring-2 ring-[#FACC15]/40 shadow-xs"
                              : "bg-white border-slate-200 hover:bg-slate-50"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-black text-xs text-slate-900">
                              Regu {otherTeamId}
                            </span>
                            {isSelected && <Check className="w-3.5 h-3.5 text-amber-900" />}
                          </div>
                          <span className="text-[10px] text-slate-500 block mt-0.5 truncate">
                            {otherSchedule
                              ? `${otherSchedule.shift?.name || "Dinas"} (${otherSchedule.post_location?.name?.replace(" Indramayu", "") || "Posko"})`
                              : "Lepas Piket (Off)"}
                          </span>
                        </button>
                      );
                    })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-all cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={!targetSwapTeamId || targetSwapTeamId === 0 || loading}
                  onClick={handleSwap}
                  className="bg-[#0F172A] hover:bg-slate-800 text-[#FACC15] font-black text-xs px-5 py-2 rounded-xl transition-all cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" />
                  <span>{loading ? "Menukar..." : "Tukar Jadwal Sekarang"}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
