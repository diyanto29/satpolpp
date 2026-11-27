"use client";

/**
 * ============================================================================
 * [SKRIPSI - BAB 3 & 4] SUB-MENU: REKAPITULASI SHIFT & POSKO PENEMPATAN
 * ============================================================================
 * Menampilkan audit penugasan gabungan:
 * - Pos Pendopo vs Pos Mako
 * - Filter shift pagi & malam
 * - Statistik pelanggaran Perda
 * - Berita Acara Pertanggungjawaban SPJ Dinas & Penarikan Periode (3 Bulan)
 */

import React, { useState, useEffect } from "react";
import Sidebar from "@/components/layout/Sidebar";
import TopHeader from "@/components/layout/TopHeader";
import ScheduleModal from "@/components/schedule/ScheduleModal";
import ReportModal from "@/components/reports/ReportModal";
import ShiftSummaryView from "@/components/reports/ShiftSummaryView";
import ExportPeriodModal from "@/components/reports/ExportPeriodModal";
import { fetchActivityReports, fetchSchedules, verifyActivityReport } from "@/lib/supabase/services";
import { ActivityReport, Schedule } from "@/types/database";
import { Clock, Download } from "lucide-react";

export default function RekapShiftPage() {
  const [reports, setReports] = useState<ActivityReport[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [selectedReport, setSelectedReport] = useState<ActivityReport | null>(null);
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isExportPeriodOpen, setIsExportPeriodOpen] = useState(false);

  useEffect(() => {
    fetchActivityReports().then((data) => setReports(data));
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
                Rekap Shift Dinas & Posko
                <span className="text-xs bg-[#FACC15] text-[#0F172A] px-3 py-0.5 rounded-full font-black shadow-xs">
                  Audit Penugasan
                </span>
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Penugasan dua posko pangkalan (Pos Pendopo & Pos Mako), statistik pelanggaran Perda, dan arsip Berita Acara.
              </p>
            </div>

            <button
              onClick={() => setIsExportPeriodOpen(true)}
              className="bg-[#0F172A] hover:bg-slate-800 text-[#FACC15] font-black text-xs px-5 py-2.5 rounded-2xl shadow-sm flex items-center gap-2 transition-all hover:scale-105 active:scale-95 cursor-pointer self-start sm:self-auto"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Ekspor SPJ & Periode 3 Bulan</span>
            </button>
          </div>

          {/* Shift Summary View */}
          <ShiftSummaryView
            schedules={schedules}
            reports={reports}
            onOpenExportPeriodModal={() => setIsExportPeriodOpen(true)}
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
    </div>
  );
}
