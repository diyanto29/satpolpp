"use client";

import React, { useState, useEffect } from "react";
import Sidebar from "@/components/layout/Sidebar";
import TopHeader from "@/components/layout/TopHeader";
import ScheduleModal from "@/components/schedule/ScheduleModal";
import AutoRosterModal from "@/components/schedule/AutoRosterModal";
import QuickEditScheduleModal from "@/components/schedule/QuickEditScheduleModal";
import ScheduleMatrixView from "@/components/schedule/ScheduleMatrixView";
import {
  fetchSchedules,
  fetchTeams,
  fetchUsers,
  TeamItem,
} from "@/lib/supabase/services";
import { Schedule } from "@/types/database";
import {
  Calendar,
  Users,
  Clock,
  MapPin,
  Plus,
  Filter,
  ShieldCheck,
  Download,
  LayoutGrid,
  Table2,
  Sparkles,
  ArrowUpDown,
  Search,
  FileSpreadsheet,
} from "lucide-react";
import { generateSpjPdf } from "@/lib/pdf/spjPdfGenerator";
import { exportSchedulesToExcel } from "@/lib/excel/excelExporter";
import ExportPeriodModal from "@/components/reports/ExportPeriodModal";

/**
 * ============================================================================
 * [SKRIPSI - BAB 3 & 4] MODUL SISTEM PENJADWALAN ROSTER 8 REGU SATPOL PP
 * ============================================================================
 * Modul ini merupakan implementasi Manajemen Sumber Daya Manusia (SDM)
 * Operasional Satuan Polisi Pamong Praja Kabupaten Indramayu.
 *
 * Fitur Utama yang Disediakan:
 *   1. Dual-View Mode:
 *      - Mode Matriks Interaktif (Shipora Logistics Matrix Grid View)
 *      - Mode Tabel Klasik (DataTable dengan Filter Shift & Pencarian)
 *   2. Generator Roster Otomatis Bulanan (1-Click Cyclic Permutation Algorithm)
 *   3. Fitur Edit Cepat & Tukar Regu (Quick Swap Shift)
 *   4. Ekspor Rekap Dokumen SPJ Resmi format PDF Berkop Dinas
 */

export default function JadwalPage() {
  // State Data Jadwal, Regu, dan Personil
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [teams, setTeams] = useState<TeamItem[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // State Tampilan & Filter
  const [viewMode, setViewMode] = useState<"matrix" | "table">("matrix");
  const [filterShift, setFilterShift] = useState<string>("all");
  const [searchTableQuery, setSearchTableQuery] = useState("");

  // Modal States
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [isAutoRosterOpen, setIsAutoRosterOpen] = useState(false);
  const [isExportPeriodOpen, setIsExportPeriodOpen] = useState(false);

  // Quick Edit Cell Modal State (Untuk Klik Sel di Matriks)
  const [selectedCell, setSelectedCell] = useState<{
    dateStr: string;
    teamId: number;
    schedule?: Schedule | null;
  } | null>(null);

  // Muat seluruh data master jadwal dan regu dari Supabase
  const loadAllScheduleData = async () => {
    setLoading(true);
    try {
      const [schedData, teamsData, usersData] = await Promise.all([
        fetchSchedules(),
        fetchTeams(),
        fetchUsers(),
      ]);
      setSchedules(schedData);
      setTeams(teamsData);
      setUsers(usersData);
    } catch (err) {
      console.warn("Error memuat data jadwal:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllScheduleData();
  }, []);

  // Filter jadwal untuk tabel klasik
  const filteredTableSchedules = schedules.filter((s) => {
    const matchShift =
      filterShift === "all" ||
      (filterShift === "pagi" && s.shift?.name.toLowerCase().includes("pagi")) ||
      (filterShift === "malam" && s.shift?.name.toLowerCase().includes("malam"));

    const q = searchTableQuery.toLowerCase().trim();
    const matchQuery =
      !q ||
      s.team?.name.toLowerCase().includes(q) ||
      s.post_location?.name.toLowerCase().includes(q) ||
      s.schedule_date.includes(q) ||
      (s.notes && s.notes.toLowerCase().includes(q));

    return matchShift && matchQuery;
  });

  // Handler saat sel pada matriks diklik oleh pengguna
  const handleCellClick = (
    dateStr: string,
    teamId: number,
    schedule?: Schedule
  ) => {
    setSelectedCell({
      dateStr,
      teamId,
      schedule: schedule || null,
    });
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex">
      {/* Sidebar Navigasi Utama */}
      <Sidebar onOpenScheduleModal={() => setIsScheduleModalOpen(true)} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <TopHeader
          onOpenScheduleModal={() => setIsScheduleModalOpen(true)}
          onOpenExportModal={() => setIsExportPeriodOpen(true)}
        />

        <main className="flex-1 p-6 sm:p-8 max-w-[1550px] w-full mx-auto space-y-6">
          {/* =========================================================================
              HEADER UTAMA HALAMAN: TITLE & ACTION BUTTONS
          ========================================================================== */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                  Pusat Penjadwalan Roster Dinas
                </h1>
                <span className="text-xs bg-[#FACC15]/20 text-slate-900 px-3 py-1 rounded-full border border-[#FACC15]/40 font-extrabold flex items-center gap-1.5 shadow-2xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  Bulan November 2026
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Sistem penjadwalan dinas rotasi berbasis regu di Pos Pendopo & Pos Mako Satpol PP Kabupaten Indramayu
              </p>
            </div>

            {/* Aksi Cepat & Pengalih Mode Tampilan */}
            <div className="flex items-center gap-2.5 flex-wrap">
              {/* Pengalih Mode: Matriks Grid vs Tabel Data */}
              <div className="bg-white p-1 rounded-2xl border border-slate-200/80 shadow-2xs flex items-center gap-1 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setViewMode("matrix")}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl transition-all cursor-pointer ${
                    viewMode === "matrix"
                      ? "bg-[#0F172A] text-[#FACC15] shadow-xs"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>Matriks Grid</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("table")}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl transition-all cursor-pointer ${
                    viewMode === "table"
                      ? "bg-[#0F172A] text-[#FACC15] shadow-xs"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                  }`}
                >
                  <Table2 className="w-3.5 h-3.5" />
                  <span>Tabel Detail</span>
                </button>
              </div>

              {/* Tombol Cetak Dokumen SPJ format PDF / Periode */}
              <button
                type="button"
                onClick={() => setIsExportPeriodOpen(true)}
                className="bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-extrabold text-xs px-3.5 py-2.5 rounded-2xl shadow-2xs flex items-center gap-1.5 transition-all hover:scale-102 active:scale-98 cursor-pointer"
                title="Cetak SPJ Resmi Berkop Dinas (PDF) & Periode"
              >
                <Download className="w-3.5 h-3.5 text-slate-600" />
                <span className="hidden sm:inline">Ekspor SPJ & Periode</span>
              </button>

              {/* Tombol Unduh Roster Excel (.xlsx) */}
              <button
                type="button"
                onClick={() => exportSchedulesToExcel(filteredTableSchedules)}
                className="bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs px-3.5 py-2.5 rounded-2xl shadow-2xs flex items-center gap-1.5 transition-all hover:scale-102 active:scale-98 cursor-pointer"
                title="Unduh Roster Jadwal format Excel (.xlsx)"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-200" />
                <span className="hidden sm:inline">Unduh Excel (.xlsx)</span>
              </button>

              {/* Tombol Pemicu Generator Roster 1 Bulan Otomatis */}
              <button
                type="button"
                onClick={() => setIsAutoRosterOpen(true)}
                className="bg-[#0F172A] hover:bg-slate-800 text-[#FACC15] font-black text-xs px-4 py-2.5 rounded-2xl shadow-sm flex items-center gap-1.5 transition-all hover:scale-102 active:scale-98 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#FACC15]" />
                <span>Auto Roster</span>
              </button>

              {/* Tombol Buat Jadwal Manual */}
              <button
                type="button"
                onClick={() => setIsScheduleModalOpen(true)}
                className="bg-[#FACC15] hover:bg-[#EAB308] text-slate-950 font-black text-xs px-4 py-2.5 rounded-2xl shadow-sm flex items-center gap-1.5 transition-all hover:scale-102 active:scale-98 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>+ Jadwal Baru</span>
              </button>
            </div>
          </div>

          {/* =========================================================================
              KONTEN UTAMA: MATRIKS GRID VS TABEL DATA
          ========================================================================== */}
          {loading ? (
            <div className="p-16 bg-white rounded-3xl border border-slate-100 shadow-soft flex flex-col items-center justify-center text-slate-400 gap-3">
              <div className="w-8 h-8 border-3 border-[#FACC15] border-t-transparent rounded-full animate-spin"></div>
              <span className="text-xs font-bold">Memuat Roster Penjadwalan Satpol PP...</span>
            </div>
          ) : viewMode === "matrix" ? (
            /* TAMPILAN 1: MATRIKS INTERAKTIF SHIPORA */
            <ScheduleMatrixView
              schedules={schedules}
              teams={teams}
              users={users}
              onCellClick={handleCellClick}
              onOpenAutoGenerate={() => setIsAutoRosterOpen(true)}
            />
          ) : (
            /* TAMPILAN 2: DATATABLE KLASIK DENGAN FILTER */
            <div className="bg-white rounded-3xl shadow-soft border border-slate-100 p-6 space-y-4 animate-fade-in">
              {/* Bar Filter & Pencarian Tabel */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="bg-slate-100 rounded-xl p-1 flex items-center gap-1 text-xs font-bold">
                    <button
                      onClick={() => setFilterShift("all")}
                      className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                        filterShift === "all" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:bg-slate-200/50"
                      }`}
                    >
                      Semua Shift
                    </button>
                    <button
                      onClick={() => setFilterShift("pagi")}
                      className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                        filterShift === "pagi" ? "bg-amber-400 text-slate-950 font-black shadow-xs" : "text-slate-600 hover:bg-slate-200/50"
                      }`}
                    >
                      Pagi
                    </button>
                    <button
                      onClick={() => setFilterShift("malam")}
                      className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                        filterShift === "malam" ? "bg-blue-600 text-white font-black shadow-xs" : "text-slate-600 hover:bg-slate-200/50"
                      }`}
                    >
                      Malam
                    </button>
                  </div>

                  <span className="text-xs text-slate-400 font-medium">
                    Total: <b>{filteredTableSchedules.length} Jadwal</b>
                  </span>
                </div>

                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Cari regu, posko, atau tanggal..."
                    value={searchTableQuery}
                    onChange={(e) => setSearchTableQuery(e.target.value)}
                    className="w-full sm:w-64 bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-1.5 text-xs font-medium focus:outline-none focus:border-amber-400 focus:bg-white transition-all"
                  />
                </div>
              </div>

              {/* Tabel Penugasan */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50/80 text-slate-400 uppercase text-[10px] font-bold">
                    <tr>
                      <th className="py-3 px-4 rounded-l-xl">Tanggal</th>
                      <th className="py-3 px-4">Regu Operasional</th>
                      <th className="py-3 px-4">Shift Jam Dinas</th>
                      <th className="py-3 px-4">Penempatan Posko</th>
                      <th className="py-3 px-4">Keterangan / Rute</th>
                      <th className="py-3 px-4 text-right rounded-r-xl">Aksi Cepat</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {filteredTableSchedules.map((schedule) => (
                      <tr key={schedule.id} className="table-row-standard group">
                        <td className="py-3.5 px-4 font-mono font-bold text-slate-800">
                          {schedule.schedule_date}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-extrabold text-slate-900 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-[#FACC15]"></span>
                            {schedule.team?.name}
                          </div>
                          <div className="text-[10px] text-slate-400 font-normal">
                            {schedule.team?.description || "Personil Lengkap"}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2.5 py-1 rounded-full font-black text-[10px] ${
                              schedule.shift?.name.toLowerCase().includes("pagi")
                                ? "bg-amber-50 text-amber-800 border border-amber-200"
                                : "bg-blue-50 text-blue-800 border border-blue-200"
                            }`}
                          >
                            {schedule.shift?.name} ({schedule.shift?.start_time?.slice(0, 5)} - {schedule.shift?.end_time?.slice(0, 5)})
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-slate-800 flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-blue-500" />
                            {schedule.post_location?.name}
                          </div>
                          <div className="text-[10px] text-slate-400 font-normal">
                            Radius Geofence: {schedule.post_location?.radius_meters}m
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 text-[11px] max-w-xs">
                          {schedule.notes || "Patroli rutin wilayah"}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              handleCellClick(
                                schedule.schedule_date,
                                schedule.team_id,
                                schedule
                              )
                            }
                            className="text-xs font-bold text-blue-600 hover:text-blue-800 hover:underline cursor-pointer"
                          >
                            Ubah / Tukar
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* =========================================================================
          MODALS
      ========================================================================== */}
      {/* 1. Modal Tambah Jadwal Manual */}
      <ScheduleModal
        isOpen={isScheduleModalOpen}
        onClose={() => setIsScheduleModalOpen(false)}
        onScheduleCreated={loadAllScheduleData}
      />

      {/* 2. Modal Generator Roster Otomatis Bulanan */}
      <AutoRosterModal
        isOpen={isAutoRosterOpen}
        onClose={() => setIsAutoRosterOpen(false)}
        onSuccess={() => loadAllScheduleData()}
      />

      {/* 3. Modal Edit Cepat Sel & Tukar Regu (Swap Shift) */}
      {selectedCell && (
        <QuickEditScheduleModal
          isOpen={Boolean(selectedCell)}
          onClose={() => setSelectedCell(null)}
          dateStr={selectedCell.dateStr}
          teamId={selectedCell.teamId}
          existingSchedule={selectedCell.schedule}
          allSchedulesOnDate={schedules.filter(
            (s) => s.schedule_date === selectedCell.dateStr
          )}
          onSuccess={loadAllScheduleData}
        />
      )}

      {/* 4. Modal Cetak Dokumen SPJ Berdasarkan Periode */}
      <ExportPeriodModal
        isOpen={isExportPeriodOpen}
        onClose={() => setIsExportPeriodOpen(false)}
        schedules={schedules}
      />
    </div>
  );
}
