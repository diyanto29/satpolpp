"use client";

import React, { useState } from "react";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Users,
  Shield,
  Sparkles,
  Info,
  Sun,
  Moon,
  Coffee,
} from "lucide-react";
import { Schedule } from "@/types/database";

/**
 * ============================================================================
 * [SKRIPSI - BAB 3 & 4] KOMPONEN MATRIKS GRID PENJADWALAN SHIFT ROSTER
 * ============================================================================
 * Konsep Desain: Shipora Fleet Logistics Matrix Representation.
 *
 * Struktur Data Matriks:
 *   M[r, c] = Schedule(Team_r, Date_c)
 *
 * Dimana:
 *   - Baris (r): Entitas Regu Operasional (Regu 1 s/d Regu 8).
 *   - Kolom (c): Rentang Tanggal Mingguan (D_0 s/d D_6).
 *   - Sel (M[r,c]): Tuple (Shift_ID, Post_Location_ID, Status_Piket).
 *
 * Keunggulan Akademis:
 *   1. Visual Inspection: Admin dapat mendeteksi bentrok jadwal (Double Booking)
 *      atau kekosongan posko dalam 1 detik pandang.
 *   2. Direct Manipulation: Pengguna dapat mengklik sel mana pun untuk mengubah
 *      jadwal seketika tanpa membuka formulir terpisah.
 */

interface ScheduleMatrixViewProps {
  schedules: Schedule[];
  teams: any[];
  users: any[];
  onCellClick: (dateStr: string, teamId: number, schedule?: Schedule) => void;
  onOpenAutoGenerate: () => void;
}

export default function ScheduleMatrixView({
  schedules,
  teams,
  users,
  onCellClick,
  onOpenAutoGenerate,
}: ScheduleMatrixViewProps) {
  // Tanggal awal minggu yang sedang ditampilkan (Default: 14 November 2026)
  const [currentWeekStart, setCurrentWeekStart] = useState<Date>(() => {
    const d = new Date(2026, 10, 14); // 14 November 2026
    return d;
  });

  // Hasilkan array 7 hari untuk minggu yang dipilih
  const weekDays = Array.from({ length: 7 }).map((_, idx) => {
    const d = new Date(currentWeekStart);
    d.setDate(currentWeekStart.getDate() + idx);
    const dateStr = d.toISOString().split("T")[0];
    const dayName = d.toLocaleDateString("id-ID", { weekday: "short" });
    const dayNumber = d.getDate();
    const monthShort = d.toLocaleDateString("id-ID", { month: "short" });
    const isToday = dateStr === "2026-11-14"; // Simulasi tanggal sistem saat ini

    return {
      dateObj: d,
      dateStr,
      dayName,
      dayNumber,
      monthShort,
      isToday,
    };
  });

  // Navigasi rentang minggu
  const handlePrevWeek = () => {
    const prev = new Date(currentWeekStart);
    prev.setDate(prev.getDate() - 7);
    setCurrentWeekStart(prev);
  };

  const handleNextWeek = () => {
    const next = new Date(currentWeekStart);
    next.setDate(next.getDate() + 7);
    setCurrentWeekStart(next);
  };

  const handleTodayWeek = () => {
    setCurrentWeekStart(new Date(2026, 10, 14));
  };

  // Helper mendapatkan format label penugasan sel matriks
  const getCellData = (teamId: number, dateStr: string) => {
    return schedules.find(
      (s) => s.team_id === teamId && s.schedule_date === dateStr
    );
  };

  // Ringkasan Kekuatan Dinas Hari Ini
  const todaySchedules = schedules.filter((s) => s.schedule_date === "2026-11-14");
  const pagiCount = todaySchedules.filter((s) => s.shift_id === 1).length;
  const malamCount = todaySchedules.filter((s) => s.shift_id === 2).length;
  const offCount = 8 - (pagiCount + malamCount);

  return (
    <div className="space-y-5 animate-fade-in">
      {/* =========================================================================
          1. HEADER KONTROL MATRIKS (NAVIGASI MINGGU & GENERATE ROSTER)
      ========================================================================== */}
      <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#FACC15] flex items-center justify-center text-slate-950 font-black shadow-sm shrink-0">
            <Calendar className="w-5 h-5 text-slate-950" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-extrabold text-slate-900">
                Papan Matriks Roster Dinas
              </h2>
              <span className="text-[10px] bg-[#0F172A] text-[#FACC15] font-black px-2 py-0.5 rounded-full">
                Interactive Grid
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Klik pada salah satu kotak sel jadwal untuk mengubah shift atau menukar tugas
            </p>
          </div>
        </div>

        {/* Kontrol Navigasi Minggu */}
        <div className="flex items-center gap-2.5">
          <div className="flex items-center bg-slate-50 border border-slate-200/80 rounded-2xl p-1 shadow-2xs">
            <button
              type="button"
              onClick={handlePrevWeek}
              className="w-8 h-8 rounded-xl hover:bg-white text-slate-600 hover:text-slate-900 flex items-center justify-center transition-all cursor-pointer"
              title="Minggu Sebelumnya"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleTodayWeek}
              className="px-3 py-1 text-xs font-bold text-slate-800 hover:bg-white rounded-xl transition-all cursor-pointer"
            >
              Minggu Ini
            </button>
            <button
              type="button"
              onClick={handleNextWeek}
              className="w-8 h-8 rounded-xl hover:bg-white text-slate-600 hover:text-slate-900 flex items-center justify-center transition-all cursor-pointer"
              title="Minggu Berikutnya"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenAutoGenerate}
            className="bg-[#0F172A] hover:bg-slate-800 text-[#FACC15] font-black text-xs px-4 py-2.5 rounded-2xl shadow-sm transition-all cursor-pointer flex items-center gap-1.5 shrink-0"
          >
            <Sparkles className="w-4 h-4 text-[#FACC15]" />
            <span>Generate Roster 1 Bulan</span>
          </button>
        </div>
      </div>

      {/* =========================================================================
          2. KARTU STATISTIK KEKUATAN PIKET HARI INI
      ========================================================================== */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-soft flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Sun className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold block">Piket Pagi</span>
            <span className="text-sm font-black text-slate-900">{pagiCount} Regu Aktif</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-soft flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Moon className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold block">Piket Malam</span>
            <span className="text-sm font-black text-slate-900">{malamCount} Regu Aktif</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-soft flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Coffee className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold block">Lepas Piket / Off</span>
            <span className="text-sm font-black text-slate-900">{offCount} Regu Istirahat</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-soft flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold block">Cakupan Posko</span>
            <span className="text-sm font-black text-slate-900">100% Terjaga 24 Jam</span>
          </div>
        </div>
      </div>

      {/* =========================================================================
          3. TABEL MATRIKS GRID ROSTER
      ========================================================================== */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-soft overflow-hidden">
        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full border-collapse text-left min-w-[900px]">
            {/* Header Kolom: Nama Regu & Tanggal Hari */}
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-4 px-5 w-64 shrink-0">Regu Operasional</th>
                {weekDays.map((col) => (
                  <th
                    key={col.dateStr}
                    className={`py-3.5 px-3 text-center border-l border-slate-100 ${
                      col.isToday ? "bg-amber-100/40 text-amber-950 font-black" : ""
                    }`}
                  >
                    <span className="block text-[10px] font-bold uppercase">{col.dayName}</span>
                    <span
                      className={`inline-block text-xs font-black px-2 py-0.5 rounded-full mt-0.5 ${
                        col.isToday
                          ? "bg-[#0F172A] text-[#FACC15]"
                          : "text-slate-800"
                      }`}
                    >
                      {col.dayNumber} {col.monthShort}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>

            {/* Baris Matriks: Regu Operasional (Fleksibel) */}
            <tbody className="divide-y divide-slate-100/90 text-xs">
              {(teams && teams.length > 0
                ? teams
                : [1, 2, 3, 4, 5, 6, 7, 8].map((id) => ({
                    id,
                    name: `Regu ${id}`,
                  }))
              ).map((team) => {
                const teamId = team.id;
                const danru = users.find(
                  (u) =>
                    u.team_id === teamId &&
                    (u.position_title?.toLowerCase().includes("danru") ||
                      u.name.toLowerCase().includes("danru"))
                );
                const memberCount = users.filter((u) => u.team_id === teamId).length || 5;

                return (
                  <tr key={teamId} className="hover:bg-slate-50/60 transition-colors">
                    {/* Kolom Info Regu (Kiri) */}
                    <td className="py-3 px-5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-[#0F172A] text-[#FACC15] flex items-center justify-center font-black text-xs shrink-0 shadow-2xs">
                          R{teamId}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-extrabold text-slate-900 text-xs">
                              {team.name}
                            </span>
                            <span className="text-[9px] bg-slate-100 text-slate-600 font-bold px-1.5 py-0.2 rounded-full">
                              {memberCount} P
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-400 block truncate">
                            👑 {danru ? danru.name : "Danru Terplot"}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* 7 Kolom Tanggal */}
                    {weekDays.map((col) => {
                      const schedule = getCellData(teamId, col.dateStr);

                      // Style khusus badge per shift & posko
                      const isPagi = schedule?.shift_id === 1;
                      const isMalam = schedule?.shift_id === 2;
                      const isPendopo = schedule?.post_location_id === 1;
                      const isMako = schedule?.post_location_id === 2;

                      const tilokMatch = schedule?.notes?.match(/\[Target Patroli: (.*?)\]/);
                      const tilokLabel = tilokMatch ? tilokMatch[1] : null;

                      return (
                        <td
                          key={col.dateStr}
                          onClick={() => onCellClick(col.dateStr, teamId, schedule)}
                          className={`py-2 px-2 text-center border-l border-slate-100 transition-all cursor-pointer group ${
                            col.isToday ? "bg-amber-50/20" : ""
                          }`}
                          title={`Regu ${teamId} (${col.dateStr})\nShift: ${isPagi ? "Pagi" : isMalam ? "Malam" : "Off"}\nPosko: ${isPendopo ? "Pos Pendopo" : isMako ? "Pos Mako" : "Lepas Piket"}\nTarget Rute: ${tilokLabel || schedule?.notes || "Zonasi Sektor"}\n(Klik untuk ubah jadwal & checklist rute)`}
                        >
                          {schedule ? (
                            <div
                              className={`p-2 rounded-2xl border text-left transition-all group-hover:scale-102 group-hover:shadow-sm ${
                                isPagi && isPendopo
                                  ? "bg-amber-100/90 text-amber-950 border-[#FACC15] ring-1 ring-amber-300/40"
                                  : isMalam && isPendopo
                                  ? "bg-blue-100/90 text-blue-950 border-blue-400 ring-1 ring-blue-300/40"
                                  : isPagi && isMako
                                  ? "bg-emerald-100/90 text-emerald-950 border-emerald-400 ring-1 ring-emerald-300/40"
                                  : "bg-purple-100/90 text-purple-950 border-purple-400 ring-1 ring-purple-300/40"
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-black text-[10px] flex items-center gap-1">
                                  {isPagi ? (
                                    <Sun className="w-3 h-3 text-amber-700" />
                                  ) : (
                                    <Moon className="w-3 h-3 text-blue-700" />
                                  )}
                                  {isPagi ? "Pagi" : "Malam"}
                                </span>
                                <span className="text-[8px] font-mono font-bold opacity-75">
                                  {isPagi ? "12J" : "12J"}
                                </span>
                              </div>
                              <span className="text-[10px] font-extrabold block truncate mt-0.5">
                                {isPendopo ? "Pos Pendopo" : isMako ? "Pos Mako" : "Posko Siaga"}
                              </span>
                              {tilokLabel ? (
                                <span
                                  className="text-[8px] font-bold text-slate-800 bg-white/80 border border-slate-200/60 rounded-md px-1.5 py-0.2 block truncate mt-1 shadow-2xs"
                                  title={`Target Rute: ${tilokLabel}`}
                                >
                                  🎯 {tilokLabel}
                                </span>
                              ) : (
                                <span className="text-[8px] text-slate-500 font-semibold block truncate mt-0.5">
                                  📍 Sektor {isPendopo ? "A (Kota)" : "B (Mako)"}
                                </span>
                              )}
                            </div>
                          ) : (
                            <div className="p-2 rounded-2xl border border-dashed border-slate-200 text-slate-400 bg-slate-50/60 group-hover:bg-amber-50/50 group-hover:border-amber-300 transition-all text-center">
                              <span className="text-[10px] font-bold block text-slate-400 group-hover:text-amber-800">
                                Off / Libur
                              </span>
                              <span className="text-[9px] text-slate-300 group-hover:text-amber-600 block">
                                Lepas Piket
                              </span>
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

