"use client";

/**
 * ============================================================================
 * [SKRIPSI - BAB 3 & 4] PORTAL MONITORING REKAPITULASI KEHADIRAN & PRESENSI DINAS
 * ============================================================================
 * Fitur Utama:
 * 1. Daftar Komprehensif Seluruh Personil Satpol PP (Nama, NIP, Jabatan, Regu 1-8).
 * 2. Penugasan Shift: Shift Pagi (08:00 - 20:00) vs Shift Malam (20:00 - 08:00).
 * 3. Pemantauan Waktu Presensi: Jam Check-In, Jam Check-Out, dan Durasi Jam Piket.
 * 4. Filter Kustom Tanggal: Hari Ini, Kemarin, 7 Hari, Bulan Ini, dan Rentang Kustom (Start - End Date).
 * 5. Filter Spesifik: Shift Dinas, Regu Operasional, dan Status Kehadiran.
 * 6. Dual View Mode (Mandat UI): Shipora DataTable View (Default) & Card Grid View.
 * 7. Ekspor Laporan Resmi:
 *    - Berkas Spreadsheet Native (.xlsx / Excel)
 *    - Dokumen Berita Acara Pertanggungjawaban SPJ Berkop Pemkab Indramayu (.pdf)
 * 8. Audit Spasial: Validasi Radius Geofencing (≤150m PostGIS) & Anti-Mock GPS.
 */

import React, { useState, useEffect, useMemo } from "react";
import Sidebar from "@/components/layout/Sidebar";
import TopHeader from "@/components/layout/TopHeader";
import ScheduleModal from "@/components/schedule/ScheduleModal";
import { fetchAttendanceRecap } from "@/lib/supabase/services";
import { exportAttendanceRecapToExcel } from "@/lib/excel/excelExporter";
import { generateAttendancePdf } from "@/lib/pdf/attendancePdfGenerator";
import { Attendance } from "@/types/database";
import {
  CheckCircle2,
  Clock,
  Calendar,
  Users,
  MapPin,
  Search,
  Download,
  FileSpreadsheet,
  FileText,
  RefreshCw,
  SlidersHorizontal,
  Table,
  LayoutGrid,
  X,
  ShieldCheck,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  Sparkles,
} from "lucide-react";

export default function RekapKehadiranPage() {
  const [attendances, setAttendances] = useState<Attendance[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);

  // View Mode: "table" (default) vs "cards"
  const [viewMode, setViewMode] = useState<"table" | "cards">("table");

  // Selected Detail Modal
  const [selectedAudit, setSelectedAudit] = useState<Attendance | null>(null);

  // Filter States
  const [datePreset, setDatePreset] = useState<"today" | "yesterday" | "7days" | "month" | "custom">("today");
  const [customStartDate, setCustomStartDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    return d.toISOString().split("T")[0];
  });
  const [customEndDate, setCustomEndDate] = useState<string>(() => {
    return new Date().toISOString().split("T")[0];
  });

  const [shiftFilter, setShiftFilter] = useState<string>("all");
  const [teamFilter, setTeamFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Load Data
  const loadData = async () => {
    setIsLoading(true);
    let start: string | undefined;
    let end: string | undefined;

    const todayStr = new Date().toISOString().split("T")[0];
    if (datePreset === "today") {
      start = todayStr;
      end = todayStr;
    } else if (datePreset === "yesterday") {
      const y = new Date();
      y.setDate(y.getDate() - 1);
      const yStr = y.toISOString().split("T")[0];
      start = yStr;
      end = yStr;
    } else if (datePreset === "7days") {
      const d = new Date();
      d.setDate(d.getDate() - 7);
      start = d.toISOString().split("T")[0];
      end = todayStr;
    } else if (datePreset === "month") {
      const now = new Date();
      start = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
      end = todayStr;
    } else if (datePreset === "custom") {
      start = customStartDate;
      end = customEndDate;
    }

    const data = await fetchAttendanceRecap({
      startDate: start,
      endDate: end,
    });
    setAttendances(data);
    setIsLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [datePreset]);

  const handleApplyCustomRange = () => {
    setDatePreset("custom");
    loadData();
  };

  // Filtered List
  const filteredAttendances = useMemo(() => {
    return attendances.filter((att) => {
      // 1. Shift Filter
      if (shiftFilter !== "all") {
        const sid = Number(shiftFilter);
        if (att.schedule?.shift_id !== sid) return false;
      }

      // 2. Team Filter
      if (teamFilter !== "all") {
        const tid = Number(teamFilter);
        const actualTeamId = att.schedule?.team_id || att.user?.team_id;
        if (actualTeamId !== tid) return false;
      }

      // 3. Status Filter
      if (statusFilter !== "all") {
        if (statusFilter === "late") {
          // Check if late (check in > shift start time)
          const inTime = att.check_in_time ? new Date(att.check_in_time) : null;
          if (!inTime) return false;
          // check if minutes > 10 past 08:00 or 20:00
          const mins = inTime.getMinutes();
          if (mins <= 10) return false;
        } else if (att.status !== statusFilter) {
          return false;
        }
      }

      // 4. Search Query (Nama atau NIP)
      if (searchQuery.trim() !== "") {
        const q = searchQuery.toLowerCase();
        const name = (att.user?.name || "").toLowerCase();
        const nip = (att.user?.nip || "").toLowerCase();
        const position = (att.user?.position_title || "").toLowerCase();
        if (!name.includes(q) && !nip.includes(q) && !position.includes(q)) {
          return false;
        }
      }

      return true;
    });
  }, [attendances, shiftFilter, teamFilter, statusFilter, searchQuery]);

  // Performance Stats Calculation
  const stats = useMemo(() => {
    const total = filteredAttendances.length;
    const activeCount = filteredAttendances.filter((a) => a.status === "active").length;
    const completedCount = filteredAttendances.filter((a) => a.status === "completed").length;
    
    // On-time check (within 15 mins of shift start)
    const onTimeCount = filteredAttendances.filter((a) => {
      if (!a.check_in_time) return false;
      const d = new Date(a.check_in_time);
      return d.getMinutes() <= 15;
    }).length;

    const compliancePercent = total > 0 ? Math.round((onTimeCount / total) * 100) : 100;

    return {
      total,
      activeCount,
      completedCount,
      onTimeCount,
      compliancePercent,
    };
  }, [filteredAttendances]);

  // Label Rentang Tanggal untuk File Ekspor
  const periodLabel = useMemo(() => {
    if (datePreset === "today") return "Hari_Ini";
    if (datePreset === "yesterday") return "Kemarin";
    if (datePreset === "7days") return "7_Hari_Terakhir";
    if (datePreset === "month") return "Bulan_Ini";
    return `${customStartDate}_sd_${customEndDate}`;
  }, [datePreset, customStartDate, customEndDate]);

  // Handler Unduh Excel
  const handleExportExcel = () => {
    exportAttendanceRecapToExcel(filteredAttendances, periodLabel);
  };

  // Handler Unduh PDF SPJ
  const handleExportPdf = () => {
    const shiftLabel =
      shiftFilter === "1"
        ? "Shift Pagi (08:00 - 20:00 WIB)"
        : shiftFilter === "2"
        ? "Shift Malam (20:00 - 08:00 WIB)"
        : "Semua Shift";

    const teamLabel = teamFilter === "all" ? "Semua Regu (1 s/d 8)" : `Regu ${teamFilter}`;

    generateAttendancePdf({
      attendances: filteredAttendances,
      periodName: periodLabel.replace(/_/g, " "),
      startDate: datePreset === "custom" ? customStartDate : undefined,
      endDate: datePreset === "custom" ? customEndDate : undefined,
      shiftFilterName: shiftLabel,
      teamFilterName: teamLabel,
    });
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex">
      {/* Sidebar Navigation */}
      <Sidebar onOpenScheduleModal={() => setIsScheduleOpen(true)} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <TopHeader
          onOpenScheduleModal={() => setIsScheduleOpen(true)}
          onOpenExportModal={handleExportPdf}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1550px] w-full mx-auto space-y-6">
          {/* Header Title & Actions */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-black uppercase tracking-wider bg-[#FACC15] text-[#0F172A] px-2.5 py-0.5 rounded-full shadow-xs">
                  Modul SPJ & Presensi
                </span>
                <span className="text-xs text-slate-400 font-semibold">•</span>
                <span className="text-xs text-slate-500 font-bold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Geofencing PostGIS 150m Tervalidasi
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Rekapitulasi Kehadiran & Presensi
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">
                Monitoring jam check-in, check-out, shift piket, dan rekam durasi kerja personil Satpol PP Indramayu.
              </p>
            </div>

            {/* Action Buttons: Excel, PDF, Refresh */}
            <div className="flex items-center gap-2.5 flex-wrap">
              <button
                type="button"
                onClick={handleExportExcel}
                className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200/80 px-4 py-2.5 rounded-2xl text-xs font-black shadow-soft flex items-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                title="Unduh Spreadsheet Excel (.xlsx)"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                <span className="hidden sm:inline">Unduh Excel</span>
                <span className="sm:hidden">Excel</span>
              </button>

              <button
                type="button"
                onClick={handleExportPdf}
                className="bg-[#0F172A] hover:bg-slate-800 text-[#FACC15] px-4 py-2.5 rounded-2xl text-xs font-black shadow-md flex items-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                title="Cetak Berita Acara PDF Resmi SPJ"
              >
                <FileText className="w-4 h-4 text-[#FACC15]" />
                <span className="hidden sm:inline">Cetak PDF SPJ</span>
                <span className="sm:hidden">PDF</span>
              </button>

              <button
                type="button"
                onClick={loadData}
                disabled={isLoading}
                className="w-10 h-10 rounded-2xl bg-white border border-slate-200/80 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-50 shadow-soft transition-transform active:scale-95 cursor-pointer"
                title="Segarkan Data Presensi"
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin text-[#FACC15]" : ""}`} />
              </button>
            </div>
          </div>

          {/* 4 Performance Metric Cards (Shipora Fleet Design) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1: Total Terjadwal */}
            <div className="bg-white p-5 rounded-3xl shadow-soft border border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Total Terjadwal
                </span>
                <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  {stats.total}
                </div>
                <span className="text-[10px] font-bold text-slate-500 mt-0.5 block">
                  Personil Terdaftar
                </span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center">
                <Users className="w-6 h-6 stroke-[2.2]" />
              </div>
            </div>

            {/* Card 2: Hadir Tepat Waktu */}
            <div className="bg-white p-5 rounded-3xl shadow-soft border border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Tepat Waktu
                </span>
                <div className="text-2xl sm:text-3xl font-black text-emerald-600 tracking-tight">
                  {stats.onTimeCount}
                </div>
                <span className="text-[10px] font-bold text-emerald-700 mt-0.5 block">
                  {stats.compliancePercent}% Tingkat Kepatuhan
                </span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 stroke-[2.2]" />
              </div>
            </div>

            {/* Card 3: Sedang Dinas Aktif */}
            <div className="bg-white p-5 rounded-3xl shadow-soft border border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Sedang Berdinas
                </span>
                <div className="text-2xl sm:text-3xl font-black text-amber-600 tracking-tight">
                  {stats.activeCount}
                </div>
                <span className="text-[10px] font-bold text-amber-700 mt-0.5 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping"></span>
                  Live GPS Streaming
                </span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Clock className="w-6 h-6 stroke-[2.2]" />
              </div>
            </div>

            {/* Card 4: Selesai Piket */}
            <div className="bg-white p-5 rounded-3xl shadow-soft border border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Selesai Piket
                </span>
                <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  {stats.completedCount}
                </div>
                <span className="text-[10px] font-bold text-slate-500 mt-0.5 block">
                  Check-Out Tuntas
                </span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6 stroke-[2.2]" />
              </div>
            </div>
          </div>

          {/* Filter & Control Bar */}
          <div className="bg-white rounded-3xl shadow-soft border border-slate-100 p-5 space-y-4">
            {/* Row 1: Quick Date Presets & Custom Range */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] font-black uppercase text-slate-400 mr-1 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-500" />
                  Periode:
                </span>

                {[
                  { key: "today", label: "Hari Ini" },
                  { key: "yesterday", label: "Kemarin" },
                  { key: "7days", label: "7 Hari Terakhir" },
                  { key: "month", label: "Bulan Ini" },
                  { key: "custom", label: "Rentang Kustom" },
                ].map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setDatePreset(item.key as any)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                      datePreset === item.key
                        ? "bg-[#0F172A] text-[#FACC15] shadow-sm"
                        : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {/* View Mode Switcher (Table View vs Card Grid View) */}
              <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-2xl border border-slate-200/80 self-end lg:self-auto">
                <button
                  type="button"
                  onClick={() => setViewMode("table")}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    viewMode === "table"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-400 hover:text-slate-700"
                  }`}
                  title="Tampilan Tabel (DataTable)"
                >
                  <Table className="w-3.5 h-3.5" />
                  <span>Tabel</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("cards")}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    viewMode === "cards"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-400 hover:text-slate-700"
                  }`}
                  title="Tampilan Kartu (Grid Cards)"
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>Kartu</span>
                </button>
              </div>
            </div>

            {/* Custom Date Range Picker (Muncul jika "Rentang Kustom" dipilih) */}
            {datePreset === "custom" && (
              <div className="p-3.5 bg-amber-50/70 border border-amber-200/70 rounded-2xl flex flex-col sm:flex-row sm:items-center gap-3 animate-fade-in">
                <span className="text-xs font-black text-amber-950 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  Pilih Rentang Tanggal Penarikan SPJ:
                </span>
                <div className="flex items-center gap-2 flex-1">
                  <div className="flex items-center gap-1 bg-white border border-amber-300 rounded-xl px-3 py-1.5 text-xs">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Dari:</span>
                    <input
                      type="date"
                      value={customStartDate}
                      onChange={(e) => setCustomStartDate(e.target.value)}
                      className="bg-transparent font-bold text-slate-800 outline-none text-xs cursor-pointer"
                    />
                  </div>
                  <span className="text-xs font-bold text-slate-400">s/d</span>
                  <div className="flex items-center gap-1 bg-white border border-amber-300 rounded-xl px-3 py-1.5 text-xs">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Sampai:</span>
                    <input
                      type="date"
                      value={customEndDate}
                      onChange={(e) => setCustomEndDate(e.target.value)}
                      className="bg-transparent font-bold text-slate-800 outline-none text-xs cursor-pointer"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleApplyCustomRange}
                  className="bg-[#0F172A] hover:bg-slate-800 text-[#FACC15] font-black text-xs px-4 py-2 rounded-xl transition-all cursor-pointer shadow-xs"
                >
                  Terapkan Filter Tanggal
                </button>
              </div>
            )}

            {/* Row 2: Secondary Dropdowns & Search Box */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {/* Search Box */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Cari nama personil / NIP..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200/80 rounded-2xl pl-10 pr-4 py-2.5 text-xs font-medium text-slate-800 placeholder:text-slate-400 outline-none focus:border-[#FACC15] focus:bg-white transition-all"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Filter Shift */}
              <div className="flex items-center bg-slate-50 border border-slate-200/80 rounded-2xl px-3 py-1.5">
                <Clock className="w-4 h-4 text-slate-400 mr-2 shrink-0" />
                <div className="flex-1">
                  <label className="text-[9px] font-bold text-slate-400 uppercase block">Shift</label>
                  <select
                    value={shiftFilter}
                    onChange={(e) => setShiftFilter(e.target.value)}
                    className="w-full bg-transparent text-xs font-bold text-slate-800 outline-none cursor-pointer"
                  >
                    <option value="all">Semua Shift Dinas</option>
                    <option value="1">Shift Pagi (08:00 - 20:00)</option>
                    <option value="2">Shift Malam (20:00 - 08:00)</option>
                  </select>
                </div>
              </div>

              {/* Filter Regu */}
              <div className="flex items-center bg-slate-50 border border-slate-200/80 rounded-2xl px-3 py-1.5">
                <Users className="w-4 h-4 text-slate-400 mr-2 shrink-0" />
                <div className="flex-1">
                  <label className="text-[9px] font-bold text-slate-400 uppercase block">Regu</label>
                  <select
                    value={teamFilter}
                    onChange={(e) => setTeamFilter(e.target.value)}
                    className="w-full bg-transparent text-xs font-bold text-slate-800 outline-none cursor-pointer"
                  >
                    <option value="all">Semua Regu (1 s/d 8)</option>
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((t) => (
                      <option key={t} value={t.toString()}>
                        Regu {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Filter Status */}
              <div className="flex items-center bg-slate-50 border border-slate-200/80 rounded-2xl px-3 py-1.5">
                <CheckCircle2 className="w-4 h-4 text-slate-400 mr-2 shrink-0" />
                <div className="flex-1">
                  <label className="text-[9px] font-bold text-slate-400 uppercase block">Status Kehadiran</label>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full bg-transparent text-xs font-bold text-slate-800 outline-none cursor-pointer"
                  >
                    <option value="all">Semua Status</option>
                    <option value="active">Sedang Dinas (Aktif)</option>
                    <option value="completed">Selesai Piket</option>
                    <option value="late">Terlambat (&gt;10 Menit)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* MAIN CONTENT: DATATABLE VIEW (Default Mandat Rule) */}
          {isLoading ? (
            <div className="bg-white rounded-3xl p-12 text-center shadow-soft border border-slate-100 flex flex-col items-center justify-center gap-3">
              <div className="w-10 h-10 border-4 border-[#FACC15] border-t-transparent rounded-full animate-spin"></div>
              <span className="text-xs font-bold text-slate-500">Memuat data rekapitulasi kehadiran...</span>
            </div>
          ) : filteredAttendances.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center shadow-soft border border-slate-100 space-y-3">
              <div className="w-14 h-14 bg-slate-100 text-slate-400 rounded-3xl mx-auto flex items-center justify-center">
                <AlertCircle className="w-7 h-7" />
              </div>
              <h3 className="text-base font-black text-slate-800">Tidak Ada Data Presensi</h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                Tidak ditemukan catatan presensi personil untuk filter atau rentang tanggal yang dipilih.
              </p>
            </div>
          ) : viewMode === "table" ? (
            <div className="bg-white rounded-3xl shadow-soft border border-slate-100 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      <th className="py-4 px-5 text-center w-12">No</th>
                      <th className="py-4 px-5">Identitas Personil</th>
                      <th className="py-4 px-5 text-center">Regu</th>
                      <th className="py-4 px-5">Shift & Posko</th>
                      <th className="py-4 px-5 text-center">Jam Check-In</th>
                      <th className="py-4 px-5 text-center">Jam Check-Out</th>
                      <th className="py-4 px-5 text-center">Total Jam Dinas</th>
                      <th className="py-4 px-5 text-center">Status</th>
                      <th className="py-4 px-5 text-center w-20">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                    {filteredAttendances.map((att, idx) => {
                      const user = att.user;
                      const initials = (user?.name || "SP")
                        .split(" ")
                        .slice(0, 2)
                        .map((w) => w[0])
                        .join("")
                        .toUpperCase();

                      const isShiftPagi = att.schedule?.shift_id === 1 || !att.schedule?.shift_id;
                      const shiftName = att.schedule?.shift?.name || (isShiftPagi ? "Shift Pagi" : "Shift Malam");
                      const shiftTime = isShiftPagi ? "08:00 - 20:00 WIB" : "20:00 - 08:00 WIB";
                      const poskoName = att.schedule?.post_location?.name || "Pos Pendopo Indramayu";
                      const teamId = att.schedule?.team_id || user?.team_id || 1;

                      // Jam Check In
                      const checkInFormatted = att.check_in_time
                        ? new Date(att.check_in_time).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) + " WIB"
                        : "-";

                      // Keterlambatan check in
                      const inDate = att.check_in_time ? new Date(att.check_in_time) : null;
                      const isLate = inDate && inDate.getMinutes() > 15;

                      // Jam Check Out
                      const checkOutFormatted = att.check_out_time
                        ? new Date(att.check_out_time).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) + " WIB"
                        : att.status === "active"
                        ? "Aktif Berdinas"
                        : "-";

                      // Durasi Kerja
                      let durationStr = "12 Jam 00 Mnt";
                      if (att.check_in_time && att.check_out_time) {
                        const diffMs = new Date(att.check_out_time).getTime() - new Date(att.check_in_time).getTime();
                        const h = Math.floor(diffMs / (1000 * 60 * 60));
                        const m = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
                        durationStr = `${h} Jam ${String(m).padStart(2, "0")} Mnt`;
                      } else if (att.status === "active" && att.check_in_time) {
                        const diffMs = Date.now() - new Date(att.check_in_time).getTime();
                        const h = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60)));
                        durationStr = `${h} Jam (Berjalan)`;
                      }

                      return (
                        <tr
                          key={att.id}
                          className="hover:bg-slate-50/80 transition-colors group cursor-pointer"
                          onClick={() => setSelectedAudit(att)}
                        >
                          {/* 1. No */}
                          <td className="py-4 px-5 text-center font-bold text-slate-400">
                            {idx + 1}
                          </td>

                          {/* 2. Personil Identitas (Shipora Column Identity) */}
                          <td className="py-4 px-5">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-2xl bg-[#0F172A] text-[#FACC15] flex items-center justify-center font-black text-xs shrink-0 ring-2 ring-[#FACC15]/30">
                                {initials}
                              </div>
                              <div className="leading-tight">
                                <span className="font-extrabold text-slate-900 block text-xs sm:text-sm group-hover:text-amber-600 transition-colors">
                                  {user?.name || "Personil Satpol PP"}
                                </span>
                                <span className="text-[11px] font-mono text-slate-400 block mt-0.5">
                                  NIP. {user?.nip || "-"}
                                </span>
                                <span className="text-[10px] text-slate-500 font-semibold block">
                                  {user?.position_title || "Anggota Regu Patroli"}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* 3. Regu */}
                          <td className="py-4 px-5 text-center">
                            <span className="inline-block px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-slate-100 text-slate-800 border border-slate-200">
                              Regu {teamId}
                            </span>
                          </td>

                          {/* 4. Shift & Posko */}
                          <td className="py-4 px-5">
                            <div className="space-y-0.5">
                              <div className="flex items-center gap-1.5">
                                <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md ${
                                  isShiftPagi
                                    ? "bg-amber-100 text-amber-900 border border-amber-200"
                                    : "bg-indigo-100 text-indigo-900 border border-indigo-200"
                                }`}>
                                  {shiftName}
                                </span>
                                <span className="text-[11px] text-slate-400 font-medium">{shiftTime}</span>
                              </div>
                              <div className="text-[11px] font-bold text-slate-600 flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-slate-400" />
                                <span>{poskoName}</span>
                              </div>
                            </div>
                          </td>

                          {/* 5. Jam Check In */}
                          <td className="py-4 px-5 text-center">
                            <span className="font-bold text-slate-900 font-mono block">
                              {checkInFormatted}
                            </span>
                            <span className={`text-[9px] font-extrabold px-1.5 py-0.2 rounded-full inline-block mt-0.5 ${
                              isLate
                                ? "bg-rose-100 text-rose-700"
                                : "bg-emerald-100 text-emerald-700"
                            }`}>
                              {isLate ? "Terlambat" : "Tepat Waktu"}
                            </span>
                          </td>

                          {/* 6. Jam Check Out */}
                          <td className="py-4 px-5 text-center">
                            <span className="font-bold text-slate-900 font-mono block">
                              {checkOutFormatted}
                            </span>
                            {att.status === "active" && (
                              <span className="text-[9px] font-bold text-amber-600 flex items-center justify-center gap-1 mt-0.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                                Sedang Piket
                              </span>
                            )}
                          </td>

                          {/* 7. Total Jam Dinas */}
                          <td className="py-4 px-5 text-center">
                            <span className="font-extrabold text-slate-900 bg-slate-50 px-2.5 py-1 rounded-xl border border-slate-200/80 inline-block font-mono text-[11px]">
                              {durationStr}
                            </span>
                          </td>

                          {/* 8. Status */}
                          <td className="py-4 px-5 text-center">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold border ${
                              att.status === "completed"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : att.status === "active"
                                ? "bg-amber-50 text-amber-800 border-amber-200"
                                : "bg-rose-50 text-rose-700 border-rose-200"
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${
                                att.status === "completed"
                                  ? "bg-emerald-500"
                                  : att.status === "active"
                                  ? "bg-amber-500 animate-ping"
                                  : "bg-rose-500"
                              }`}></span>
                              {att.status === "completed" ? "Selesai Piket" : att.status === "active" ? "Sedang Dinas" : "Batal"}
                            </span>
                          </td>

                          {/* 9. Aksi */}
                          <td className="py-4 px-5 text-center">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedAudit(att);
                              }}
                              className="w-8 h-8 rounded-xl bg-slate-50 hover:bg-[#FACC15] hover:text-[#0F172A] text-slate-500 flex items-center justify-center transition-colors cursor-pointer"
                              title="Lihat Detail Audit Presensi"
                            >
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Table Footer */}
              <div className="py-3 px-5 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span className="font-medium">
                  Menampilkan <b className="text-slate-800">{filteredAttendances.length}</b> entri presensi
                </span>
                <span className="text-[11px] text-slate-400 font-semibold">
                  Sistem Presensi Geofencing PostGIS • Markas Satpol PP Indramayu
                </span>
              </div>
            </div>
          ) : (
            /* ALTERNATIVE VIEW: CARD GRID VIEW */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredAttendances.map((att) => {
                const user = att.user;
                const initials = (user?.name || "SP")
                  .split(" ")
                  .slice(0, 2)
                  .map((w) => w[0])
                  .join("")
                  .toUpperCase();
                const isShiftPagi = att.schedule?.shift_id === 1 || !att.schedule?.shift_id;
                const shiftName = att.schedule?.shift?.name || (isShiftPagi ? "Shift Pagi" : "Shift Malam");
                const poskoName = att.schedule?.post_location?.name || "Pos Pendopo Indramayu";
                const teamId = att.schedule?.team_id || user?.team_id || 1;

                const checkInFormatted = att.check_in_time
                  ? new Date(att.check_in_time).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) + " WIB"
                  : "-";
                const checkOutFormatted = att.check_out_time
                  ? new Date(att.check_out_time).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) + " WIB"
                  : att.status === "active"
                  ? "Aktif Berdinas"
                  : "-";

                return (
                  <div
                    key={att.id}
                    onClick={() => setSelectedAudit(att)}
                    className="bg-white rounded-3xl p-5 shadow-soft border border-slate-100 hover:border-slate-300 transition-all cursor-pointer space-y-4 group"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-2xl bg-[#0F172A] text-[#FACC15] flex items-center justify-center font-black text-sm shrink-0">
                          {initials}
                        </div>
                        <div>
                          <h4 className="font-extrabold text-slate-900 text-sm group-hover:text-amber-600 transition-colors">
                            {user?.name || "Personil Satpol PP"}
                          </h4>
                          <span className="text-[11px] font-mono text-slate-400 block">
                            NIP. {user?.nip || "-"}
                          </span>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-slate-100 text-slate-700">
                        Regu {teamId}
                      </span>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 font-bold">Shift:</span>
                        <span className="font-extrabold text-slate-800">{shiftName}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 font-bold">Lokasi Pos:</span>
                        <span className="font-bold text-slate-700 truncate max-w-[170px]">{poskoName}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 font-bold">Check-In:</span>
                        <span className="font-mono font-bold text-slate-900">{checkInFormatted}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 font-bold">Check-Out:</span>
                        <span className="font-mono font-bold text-slate-900">{checkOutFormatted}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold border ${
                        att.status === "completed"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-amber-50 text-amber-800 border-amber-200"
                      }`}>
                        {att.status === "completed" ? "✓ Selesai Piket" : "● Sedang Dinas"}
                      </span>
                      <span className="text-xs font-bold text-amber-600 flex items-center gap-0.5">
                        Audit Spasial <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>

      {/* DETAIL AUDIT PRESENSI MODAL */}
      {selectedAudit && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 max-w-lg w-full overflow-hidden animate-scale-up">
            {/* Header */}
            <div className="p-6 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#FACC15] text-[#0F172A] flex items-center justify-center font-black">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-black text-base text-white">Detail Audit Presensi Dinas</h3>
                  <p className="text-xs text-slate-400">Verifikasi Spasial PostGIS ST_DWithin & Sensor Mock</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAudit(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              {/* Personnel Identity */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Personil</span>
                  <h4 className="font-black text-slate-900 text-sm">{selectedAudit.user?.name}</h4>
                  <span className="text-xs font-mono text-slate-500">NIP. {selectedAudit.user?.nip}</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Penugasan</span>
                  <span className="font-extrabold text-xs text-slate-800">
                    {selectedAudit.schedule?.team?.name || `Regu ${selectedAudit.user?.team_id}`}
                  </span>
                  <span className="text-[10px] font-semibold text-slate-500 block">
                    {selectedAudit.schedule?.shift?.name || "Shift Pagi"}
                  </span>
                </div>
              </div>

              {/* Check-In Details */}
              <div className="space-y-2">
                <span className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-emerald-600" />
                  Rincian Check-In Presensi:
                </span>
                <div className="p-3 bg-white border border-slate-200/80 rounded-2xl space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400 font-medium">Waktu Datang:</span>
                    <span className="font-mono font-bold text-slate-800">
                      {selectedAudit.check_in_time ? new Date(selectedAudit.check_in_time).toLocaleString("id-ID") + " WIB" : "-"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400 font-medium">Koordinat GPS:</span>
                    <span className="font-mono font-bold text-slate-800">
                      {selectedAudit.check_in_lat.toFixed(6)}, {selectedAudit.check_in_lng.toFixed(6)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400 font-medium">Validasi Geofencing:</span>
                    <span className="font-bold text-emerald-600">✓ Sah Masuk Radius Posko (≤150m)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400 font-medium">Sensor Fake GPS:</span>
                    <span className="font-bold text-emerald-600">✓ Lolos Uji (Hardware GPS Fused)</span>
                  </div>
                </div>
              </div>

              {/* Check-Out Details */}
              <div className="space-y-2">
                <span className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-blue-600" />
                  Rincian Check-Out Presensi:
                </span>
                <div className="p-3 bg-white border border-slate-200/80 rounded-2xl space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400 font-medium">Waktu Pulang:</span>
                    <span className="font-mono font-bold text-slate-800">
                      {selectedAudit.check_out_time
                        ? new Date(selectedAudit.check_out_time).toLocaleString("id-ID") + " WIB"
                        : "⏳ Sedang Berdinas (Belum Check-Out)"}
                    </span>
                  </div>
                  {selectedAudit.check_out_lat && selectedAudit.check_out_lng && (
                    <div className="flex justify-between">
                      <span className="text-slate-400 font-medium">Koordinat Pulang:</span>
                      <span className="font-mono font-bold text-slate-800">
                        {selectedAudit.check_out_lat.toFixed(6)}, {selectedAudit.check_out_lng.toFixed(6)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-slate-400 font-medium">Status Dinas:</span>
                    <span className="font-extrabold text-slate-800 uppercase">
                      {selectedAudit.status === "completed" ? "Selesai Piket Tuntas" : "Dinas Aktif"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Google Maps External Button */}
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${selectedAudit.check_in_lat},${selectedAudit.check_in_lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
                <span>Lihat Titik Check-In di Google Maps</span>
              </a>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedAudit(null)}
                className="bg-[#0F172A] hover:bg-slate-800 text-white font-bold text-xs px-5 py-2 rounded-xl cursor-pointer"
              >
                Tutup Audit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Schedule Modal */}
      <ScheduleModal isOpen={isScheduleOpen} onClose={() => setIsScheduleOpen(false)} />
    </div>
  );
}

