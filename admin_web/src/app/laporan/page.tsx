"use client";

/**
 * ============================================================================
 * [SKRIPSI - BAB 3 & 4] SUB-MENU: GALERI BUKTI FOTO PENINDAKAN LAPANGAN
 * ============================================================================
 * Menampilkan feed bukti visual in-app camera ber-watermark GPS autentik,
 * filter kategori penindakan Perda, dan aksi audit verifikasi SPJ.
 */

import React, { useState, useEffect } from "react";
import Sidebar from "@/components/layout/Sidebar";
import TopHeader from "@/components/layout/TopHeader";
import ScheduleModal from "@/components/schedule/ScheduleModal";
import ReportModal from "@/components/reports/ReportModal";
import ReportFeedView from "@/components/reports/ReportFeedView";
import ExportPeriodModal from "@/components/reports/ExportPeriodModal";
import CreateReportModal from "@/components/reports/CreateReportModal";
import { fetchActivityReports, fetchSchedules, verifyActivityReport } from "@/lib/supabase/services";
import { ActivityReport, Schedule } from "@/types/database";
import { Download, PlusCircle } from "lucide-react";

export default function GaleriLaporanPage() {
  const [reports, setReports] = useState<ActivityReport[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [selectedReport, setSelectedReport] = useState<ActivityReport | null>(null);
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isExportPeriodOpen, setIsExportPeriodOpen] = useState(false);
  const [isCreateReportOpen, setIsCreateReportOpen] = useState(false);
  const [filterCategory, setFilterCategory] = useState("all");

  const loadReports = () => {
    fetchActivityReports().then((data) => setReports(data));
  };

  useEffect(() => {
    loadReports();
    fetchSchedules().then((data) => setSchedules(data));
  }, []);

  const handleVerifyReport = async (id: number) => {
    await verifyActivityReport(id);
    setReports((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: "verified" as const } : r))
    );
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex">
      {/* Sidebar Navigation */}
      <Sidebar onOpenScheduleModal={() => setIsScheduleOpen(true)} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <TopHeader
          onOpenScheduleModal={() => setIsScheduleOpen(true)}
          onOpenExportModal={() => setIsExportPeriodOpen(true)}
        />

        <main className="flex-1 p-6 sm:p-8 max-w-[1550px] w-full mx-auto space-y-6">
          {/* Header Title & Action */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
                Galeri Bukti Foto Penindakan
                <span className="text-xs bg-[#FACC15] text-[#0F172A] px-3 py-0.5 rounded-full font-black shadow-xs">
                  Geotagged Camera
                </span>
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Dokumentasi autentik in-app kamera ber-watermark geotag GPS untuk verifikasi dan lampiran Berita Acara SPJ.
              </p>
            </div>

            <div className="flex items-center gap-3 self-start sm:self-auto">
              <button
                onClick={() => setIsCreateReportOpen(true)}
                className="bg-[#FACC15] hover:bg-amber-400 text-slate-900 font-extrabold text-xs px-4 py-2.5 rounded-2xl shadow-sm flex items-center gap-2 transition-all hover:scale-105 active:scale-95 cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>+ Unggah Laporan Kegiatan</span>
              </button>

              <button
                onClick={() => setIsExportPeriodOpen(true)}
                className="bg-[#0F172A] hover:bg-slate-800 text-[#FACC15] font-black text-xs px-4 py-2.5 rounded-2xl shadow-sm flex items-center gap-2 transition-all hover:scale-105 active:scale-95 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Ekspor SPJ PDF / Excel</span>
              </button>
            </div>
          </div>

          {/* Report Feed View */}
          <ReportFeedView
            reports={reports}
            filterCategory={filterCategory}
            onFilterChange={setFilterCategory}
            onOpenReportModal={(rep) => {
              setSelectedReport(rep);
              setIsReportModalOpen(true);
            }}
            onGenerateSpj={() => setIsExportPeriodOpen(true)}
          />
        </main>
      </div>

      {/* Global Modals */}
      <ScheduleModal isOpen={isScheduleOpen} onClose={() => setIsScheduleOpen(false)} />
      <ReportModal
        isOpen={isReportModalOpen}
        onClose={() => {
          setIsReportModalOpen(false);
          setSelectedReport(null);
        }}
        report={selectedReport}
        onVerify={handleVerifyReport}
      />
      <ExportPeriodModal
        isOpen={isExportPeriodOpen}
        onClose={() => setIsExportPeriodOpen(false)}
        schedules={schedules}
        reports={reports}
      />
      <CreateReportModal
        isOpen={isCreateReportOpen}
        onClose={() => setIsCreateReportOpen(false)}
        onSuccess={loadReports}
      />
    </div>
  );
}
