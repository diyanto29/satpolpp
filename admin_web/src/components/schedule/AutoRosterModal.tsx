"use client";

import React, { useState } from "react";
import {
  X,
  Sparkles,
  Calendar,
  CheckCircle,
  Loader2,
  Users,
  Shield,
  Clock,
  ArrowRight,
  AlertCircle,
  Info,
} from "lucide-react";
import {
  generateCyclicRoster,
  insertBatchSchedules,
} from "@/lib/supabase/services";
import { Schedule } from "@/types/database";

/**
 * ============================================================================
 * [SKRIPSI - BAB 3 & 4] KOMPONEN MODAL GENERATOR ROSTER OTOMATIS BULANAN
 * ============================================================================
 * Menyediakan antarmuka untuk menjalankan Algoritma Permutasi Siklis Berulang
 * (Cyclic Permutation Roster) secara otomatis untuk 1 bulan penuh (30/31 hari).
 *
 * Meniadakan beban input manual admin yang sebelumnya harus menginput
 * 8 regu x 30 hari = 240 kali transaksi menjadi 1 kali klik terotomatisasi.
 */

interface AutoRosterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (newSchedules: Schedule[]) => void;
}

export default function AutoRosterModal({
  isOpen,
  onClose,
  onSuccess,
}: AutoRosterModalProps) {
  // Pilihan Bulan & Tahun
  const [selectedMonth, setSelectedMonth] = useState("11"); // 11 = November
  const [selectedYear, setSelectedYear] = useState("2026");
  const [startOffset, setStartOffset] = useState(0); // Rotasi awal mulai dari Regu 1
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isClosing, setIsClosing] = useState(false);

  if (!isOpen) return null;

  // Tutup dengan animasi fade out mulus (200ms)
  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      setIsSuccess(false);
      setErrorMsg(null);
      onClose();
    }, 200);
  };

  // Hitung jumlah hari dalam bulan yang dipilih
  const daysInMonth = new Date(
    parseInt(selectedYear),
    parseInt(selectedMonth),
    0
  ).getDate();

  const startDateStr = `${selectedYear}-${selectedMonth.padStart(2, "0")}-01`;

  // Preview jadwal yang akan dihasilkan oleh algoritma
  const previewData = generateCyclicRoster({
    startDate: startDateStr,
    daysCount: daysInMonth,
    startOffset,
    step: 1,
  });

  const handleGenerateAndSave = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      // 1. Eksekusi penyimpanan massal (Batch Insert) ke database Supabase
      const savedSchedules = await insertBatchSchedules(previewData);

      setIsSuccess(true);
      setTimeout(() => {
        onSuccess(savedSchedules);
        handleClose();
      }, 1200);
    } catch (err: any) {
      setErrorMsg(err?.message || "Gagal menghasilkan jadwal roster.");
    } finally {
      setLoading(false);
    }
  };

  const monthNames = [
    { value: "01", label: "Januari" },
    { value: "02", label: "Februari" },
    { value: "03", label: "Maret" },
    { value: "04", label: "April" },
    { value: "05", label: "Mei" },
    { value: "06", label: "Juni" },
    { value: "07", label: "Juli" },
    { value: "08", label: "Agustus" },
    { value: "09", label: "September" },
    { value: "10", label: "Oktober" },
    { value: "11", label: "November" },
    { value: "12", label: "Desember" },
  ];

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
        className={`bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[min(94vh,850px)] flex flex-col my-auto border border-slate-100 relative overflow-hidden ${
          isClosing ? "animate-modal-out" : "animate-modal-pop"
        }`}
      >
        {/* =========================================================================
            HEADER MODAL
        ========================================================================== */}
        <div className="bg-[#0F172A] px-7 py-5 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#FACC15] flex items-center justify-center text-slate-950 font-black shadow-sm shrink-0">
              <Sparkles className="w-6 h-6 text-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-extrabold text-white">
                  Generator Roster Otomatis Bulanan
                </h2>
                <span className="text-[10px] bg-[#FACC15] text-slate-950 font-black px-2 py-0.5 rounded-full">
                  Algoritma Siklis 8 Regu
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Pembangkitan jadwal dinas otomatis 30 hari proporsional tanpa konflik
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
              Roster Jadwal Berhasil Diterbitkan!
            </h3>
            <p className="text-xs text-slate-500 max-w-md">
              Sebanyak <b>{previewData.length} penugasan dinas</b> untuk 8 regu
              telah otomatis terplot ke Pos Pendopo dan Pos Mako Satpol PP Indramayu.
            </p>
          </div>
        ) : (
          <div className="p-6 sm:p-7 overflow-y-auto flex-1 min-h-0 scrollbar-thin">
            {errorMsg && (
              <div className="p-3 mb-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-center gap-2.5 text-xs text-rose-700">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Kolom Kiri (6 Kolom Desktop): Konfigurasi Periode & Aturan Algoritma */}
              <div className="md:col-span-6 space-y-4">
                {/* 1. Pengaturan Periode Bulan & Tahun */}
                <div className="p-4.5 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-3">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-amber-500" />
                    1. Pilih Periode Roster
                  </span>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Bulan</label>
                      <select
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-amber-400 transition-all cursor-pointer"
                      >
                        {monthNames.map((m) => (
                          <option key={m.value} value={m.value}>
                            {m.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Tahun</label>
                      <select
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-amber-400 transition-all cursor-pointer"
                      >
                        <option value="2026">2026 (Tahun Ini)</option>
                        <option value="2027">2027</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1.5 text-slate-500 border-t border-slate-200/60">
                    <span>Total Hari di Bulan Ini:</span>
                    <span className="font-extrabold text-slate-900 font-mono">
                      {daysInMonth} Hari Penuh
                    </span>
                  </div>
                </div>

                {/* 2. Ringkasan Algoritma Penjadwalan Roster */}
                <div className="p-4.5 bg-amber-50/70 border border-amber-200/80 rounded-2xl space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black text-amber-950 uppercase tracking-wider flex items-center gap-1.5">
                      <Shield className="w-3.5 h-3.5 text-amber-600" />
                      2. Aturan Permutasi Siklis 8 Regu
                    </span>
                    <span className="text-[10px] bg-[#FACC15] text-slate-950 font-black px-2 py-0.5 rounded-full">
                      Beban Adil (Fair Ratio)
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] text-amber-900">
                    <div className="p-2.5 bg-white/80 rounded-xl border border-amber-200/60">
                      <b className="block text-slate-900 font-extrabold">Pos Pendopo:</b>
                      <span>Pagi: 1 Regu • Malam: 1 Regu</span>
                    </div>
                    <div className="p-2.5 bg-white/80 rounded-xl border border-amber-200/60">
                      <b className="block text-slate-900 font-extrabold">Pos Mako Satpol:</b>
                      <span>Pagi: 1 Regu • Malam: 1 Regu</span>
                    </div>
                  </div>

                  <p className="text-[10px] text-amber-800 leading-relaxed">
                    💡 <b>Prinsip Algoritma:</b> 4 Regu berdinas aktif (2 Pagi & 2 Malam), sedangkan 4 Regu lainnya berstatus Lepas Piket/Cadangan Siaga. Setiap hari urutan regu bergeser secara modulo berurutan sehingga seluruh personil mendapatkan jam istirahat yang cukup sesuai regulasi kedinasan.
                  </p>
                </div>
              </div>

              {/* Kolom Kanan (6 Kolom Desktop): Cuplikan Simulasi Jadwal */}
              <div className="md:col-span-6 space-y-2 flex flex-col min-h-0">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-blue-600" />
                    Preview Hasil Pembangkitan Roster
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    Total: {previewData.length} Slot
                  </span>
                </div>

                <div className="border border-slate-200 rounded-2xl overflow-y-auto max-h-[340px] divide-y divide-slate-100 text-xs scrollbar-thin bg-white">
                  {previewData.slice(0, 16).map((item, i) => (
                    <div
                      key={i}
                      className="p-2.5 px-3.5 flex items-center justify-between hover:bg-slate-50 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-slate-500 font-bold text-[10px]">
                          {item.schedule_date}
                        </span>
                        <span className="font-extrabold text-slate-900 bg-amber-100 text-amber-900 px-2 py-0.5 rounded-md text-[11px]">
                          Regu {item.team_id}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            item.shift_id === 1
                              ? "bg-amber-50 text-amber-700 border border-amber-200"
                              : "bg-blue-50 text-blue-700 border border-blue-200"
                          }`}
                        >
                          {item.shift_id === 1 ? "Shift Pagi" : "Shift Malam"}
                        </span>
                        <span className="text-[10px] text-slate-600 font-medium">
                          {item.post_location_id === 1 ? "Pos Pendopo" : "Pos Mako"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            FOOTER ACTIONS
        ========================================================================== */}
        <div className="p-4 px-7 border-t border-slate-100 shrink-0 sticky bottom-0 bg-white/95 backdrop-blur-xs flex items-center justify-between">
          <span className="text-xs text-slate-400 font-medium">
            Akan dibuat: <b>{previewData.length} Slot Jadwal</b>
          </span>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleClose}
              disabled={loading}
              className="px-4 py-2 rounded-2xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-all cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={handleGenerateAndSave}
              className="bg-[#0F172A] hover:bg-slate-800 text-[#FACC15] font-black text-xs px-6 py-2.5 rounded-2xl shadow-sm transition-all cursor-pointer disabled:opacity-50 flex items-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#FACC15]" />
                  <span>Menyimpan Roster...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-[#FACC15]" />
                  <span>Generate Roster 1 Bulan</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
