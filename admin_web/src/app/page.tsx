"use client";

import React, { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import Sidebar from "@/components/layout/Sidebar";
import TopHeader from "@/components/layout/TopHeader";
import PatrolOverviewCard from "@/components/monitoring/PatrolOverviewCard";
import ScheduleModal from "@/components/schedule/ScheduleModal";
import ReportModal from "@/components/reports/ReportModal";
import { Personnel, initialPersonnelList } from "@/types/personnel";
import { ActivityReport } from "@/types/database";
import { fetchActivityReports } from "@/lib/supabase/services";
import { Users, Clock, MapPin, AlertCircle, Eye } from "lucide-react";

// Dynamic import for Leaflet map to prevent SSR window error
const LiveMap = dynamic(() => import("@/components/monitoring/LiveMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[550px] lg:h-[calc(100vh-230px)] rounded-3xl bg-white shadow-soft border border-slate-100 flex flex-col items-center justify-center text-slate-400 gap-3">
      <div className="w-10 h-10 border-4 border-[#FACC15] border-t-transparent rounded-full animate-spin"></div>
      <span className="text-xs font-semibold">Memuat Peta Live Tracking Indramayu...</span>
    </div>
  ),
});

export default function DashboardPage() {
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [selectedPersonnel, setSelectedPersonnel] = useState<Personnel>(initialPersonnelList[0]);
  const [isFollowMode, setIsFollowMode] = useState(true);
  const [reports, setReports] = useState<ActivityReport[]>([]);

  useEffect(() => {
    fetchActivityReports().then((data) => setReports(data));
  }, []);

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex">
      {/* Left Sidebar Menu */}
      <Sidebar
        onOpenScheduleModal={() => setIsScheduleOpen(true)}
      />

      {/* Right Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <TopHeader onOpenScheduleModal={() => setIsScheduleOpen(true)} />

        {/* Scrollable Main Workspace */}
        <main className="flex-1 p-6 sm:p-8 max-w-[1550px] w-full mx-auto space-y-6">
          {/* 4 Stat Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1 */}
            <div
              className="bg-white p-5 rounded-3xl shadow-soft border border-slate-100 interactive-card animate-card-slide"
              style={{ animationDelay: "0ms" }}
            >
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Personil Sedang Patroli
                </span>
                <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Users className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-extrabold text-slate-900">11 Anggota</div>
              <div className="text-[11px] text-emerald-600 font-semibold mt-1 flex items-center gap-1">
                <span>↑ 2 Regu Berdinas</span>
                <span className="text-slate-400 font-normal">• Pos Pendopo Indramayu</span>
              </div>
            </div>

            {/* Card 2 */}
            <div
              className="bg-white p-5 rounded-3xl shadow-soft border border-slate-100 interactive-card animate-card-slide"
              style={{ animationDelay: "60ms" }}
            >
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Shift Berjalan
                </span>
                <div className="w-8 h-8 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Clock className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-extrabold text-slate-900">Shift Pagi</div>
              <div className="text-[11px] text-slate-500 font-medium mt-1">
                08:00 - 20:00 WIB (Sisa 5.5 jam)
              </div>
            </div>

            {/* Card 3 */}
            <div
              className="bg-white p-5 rounded-3xl shadow-soft border border-slate-100 interactive-card animate-card-slide"
              style={{ animationDelay: "120ms" }}
            >
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Tilok Terpatroli
                </span>
                <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <MapPin className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-extrabold text-slate-900">4 / 4 Tilok</div>
              <div className="text-[11px] text-emerald-600 font-semibold mt-1">
                ✓ 100% Target Tilok Indramayu Tuntas
              </div>
            </div>

            {/* Card 4 */}
            <div
              className="bg-white p-5 rounded-3xl shadow-soft border border-slate-100 interactive-card animate-card-slide"
              style={{ animationDelay: "180ms" }}
            >
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Laporan Lapangan
                </span>
                <div className="w-8 h-8 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center">
                  <AlertCircle className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-extrabold text-slate-900">
                {reports.length > 0 ? `${reports.length} Kejadian` : "1 Kejadian"}
              </div>
              <div className="text-[11px] text-slate-500 font-medium mt-1">
                {reports.length > 0 && reports[0].location_name
                  ? `${reports[0].location_name}`
                  : "Penertiban PKL Pasar Baru (Tuntas)"}
              </div>
            </div>
          </div>

          {/* Main Content Split: Live Map (8 cols) + Patrol Overview Card (4 cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 animate-card-slide" style={{ animationDelay: "150ms" }}>
              <LiveMap
                selectedPersonnelId={selectedPersonnel.id}
                onSelectPersonnel={(person) => setSelectedPersonnel(person)}
                isFollowMode={isFollowMode}
                onToggleFollowMode={setIsFollowMode}
              />
            </div>
            <div className="lg:col-span-4 animate-card-slide" style={{ animationDelay: "200ms" }}>
              <PatrolOverviewCard
                selectedPersonnel={selectedPersonnel}
                onSelectPersonnel={(person) => setSelectedPersonnel(person)}
                onOpenReportModal={() => setIsReportOpen(true)}
                isFollowMode={isFollowMode}
                onToggleFollowMode={setIsFollowMode}
              />
            </div>
          </div>

          {/* Tabel Log Aktivitas Terbaru */}
          <div
            className="bg-white rounded-3xl shadow-soft border border-slate-100 p-6 space-y-4 animate-card-slide"
            style={{ animationDelay: "250ms" }}
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Log Linimasa & Kejadian Lapangan Terbaru
                </h2>
                <p className="text-xs text-slate-400">
                  Data real-time sinkronisasi dari aplikasi mobile Android personil piket Satpol PP Indramayu.
                </p>
              </div>
              <span className="text-xs bg-slate-50 text-slate-600 font-bold px-3 py-1 rounded-full border border-slate-100">
                Hari Ini, 14 Nov 2026
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-400 uppercase text-[10px] font-bold">
                  <tr>
                    <th className="py-3 px-4 rounded-l-xl">Waktu</th>
                    <th className="py-3 px-4">Personil / Regu</th>
                    <th className="py-3 px-4">Titik Lokasi (Tilok)</th>
                    <th className="py-3 px-4">Aktivitas / Penindakan</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right rounded-r-xl">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {/* Row 1 */}
                  <tr className="table-row-standard group">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-700">10:40 WIB</td>
                    <td className="py-3.5 px-4">
                      <div className="font-extrabold text-slate-900">Bripka Hendra</div>
                      <div className="text-[10px] text-slate-400 font-normal">Danru Regu 2 (Pos Pendopo)</div>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-800">Tilok 2: Pasar Baru Indramayu</td>
                    <td className="py-3.5 px-4 text-slate-600">
                      Penertiban PKL di atas trotoar Jl. Sudirman • Bpk. Anwar
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-3 py-1 rounded-full bg-rose-50 text-rose-600 font-bold text-[10px] border border-rose-100">
                        Pelanggaran Perda
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => setIsReportOpen(true)}
                        className="bg-[#FACC15] hover:bg-[#EAB308] text-[#0F172A] font-bold text-[10px] px-3.5 py-1.5 rounded-full shadow-xs transition-transform active:scale-95 cursor-pointer flex items-center gap-1.5 ml-auto"
                      >
                        <Eye className="w-3 h-3 stroke-[2.5]" />
                        <span>Lihat Bukti</span>
                      </button>
                    </td>
                  </tr>

                  {/* Row 2 */}
                  <tr className="table-row-standard group">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-700">09:15 WIB</td>
                    <td className="py-3.5 px-4">
                      <div className="font-extrabold text-slate-900">Briptu Agus Santoso</div>
                      <div className="text-[10px] text-slate-400 font-normal">Anggota Regu 2 (Pos Pendopo)</div>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-800">Tilok 1: Taman Cimanuk</td>
                    <td className="py-3.5 px-4 text-slate-600">
                      Patroli Cipta Kondisi • Singgah 25 menit • Kondisi Tertib
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-600 font-bold text-[10px] border border-emerald-100">
                        Selesai Singgah
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <span className="text-[10px] text-slate-400 font-medium">Tercatat GPS</span>
                    </td>
                  </tr>

                  {/* Row 3 */}
                  <tr className="table-row-standard group">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-700">08:05 WIB</td>
                    <td className="py-3.5 px-4">
                      <div className="font-extrabold text-slate-900">Bripka Dedi Supriyadi</div>
                      <div className="text-[10px] text-slate-400 font-normal">Danru Regu 1 (Pos Pendopo)</div>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-800">Sektor Patroli Indramayu Kota</td>
                    <td className="py-3.5 px-4 text-slate-600">
                      Mulai Patroli Lapangan • 6 Personil Regu 1 Bergerak
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-600 font-bold text-[10px] border border-blue-100">
                        Patroli Aktif
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <span className="text-[10px] text-slate-400 font-medium">Live GPS Aktif</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

        </main>
      </div>

      {/* Modals */}
      <ScheduleModal isOpen={isScheduleOpen} onClose={() => setIsScheduleOpen(false)} />
      <ReportModal isOpen={isReportOpen} onClose={() => setIsReportOpen(false)} />
    </div>
  );
}
