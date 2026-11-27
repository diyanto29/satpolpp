"use client";

/**
 * ============================================================================
 * [SKRIPSI - BAB 3 & 4] KOMPONEN REKAPITULASI JADWAL & SHIFT DINAS
 * ============================================================================
 * Menyediakan audit penugasan multi-posko (Pos Pendopo & Pos Mako)
 * serta rekapitulasi penindakan Perda untuk pelaporan SPJ resmi Satpol PP.
 */

import React, { useState, useMemo } from "react";
import {
  Calendar,
  Clock,
  Building2,
  Shield,
  AlertTriangle,
  Download,
  CheckCircle,
  FileText,
  Users,
  FileSpreadsheet,
} from "lucide-react";
import { getShiftAuditSummary } from "@/lib/reports/reportAuditServices";
import HorizontalDateScroller from "@/components/reports/HorizontalDateScroller";
import { generateSpjPdf } from "@/lib/pdf/spjPdfGenerator";
import { exportActivityReportsToExcel } from "@/lib/excel/excelExporter";
import { ActivityReport, Schedule } from "@/types/database";

interface ShiftSummaryViewProps {
  schedules: Schedule[];
  reports: ActivityReport[];
  onOpenExportPeriodModal?: () => void;
}

export default function ShiftSummaryView({
  schedules,
  reports,
  onOpenExportPeriodModal,
}: ShiftSummaryViewProps) {
  const todayStr = useMemo(() => new Date().toISOString().split("T")[0], []);
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [selectedShiftId, setSelectedShiftId] = useState<number>(1);

  const shiftData = useMemo(() => {
    return getShiftAuditSummary(selectedDate, selectedShiftId);
  }, [selectedDate, selectedShiftId]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* 1. Shift Selector Pills */}
      <div className="bg-white p-4 sm:p-5 rounded-3xl shadow-soft border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-slate-500" />
          <span className="text-xs font-extrabold text-slate-800">
            Pilih Shift Dinas:
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setSelectedShiftId(1)}
            className={`px-4 py-2 rounded-2xl text-xs font-extrabold transition-all flex items-center gap-2 cursor-pointer ${
              selectedShiftId === 1
                ? "bg-[#0F172A] text-[#FACC15] shadow-md"
                : "bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-100"
            }`}
          >
            <span>☀️ Shift Pagi (08:00 - 20:00 WIB)</span>
          </button>
          <button
            onClick={() => setSelectedShiftId(2)}
            className={`px-4 py-2 rounded-2xl text-xs font-extrabold transition-all flex items-center gap-2 cursor-pointer ${
              selectedShiftId === 2
                ? "bg-[#0F172A] text-[#FACC15] shadow-md"
                : "bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-100"
            }`}
          >
            <span>🌙 Shift Malam (20:00 - 08:00 WIB)</span>
          </button>
        </div>
      </div>

      {/* 2. Horizontal Date Scroller */}
      <HorizontalDateScroller
        selectedDate={selectedDate}
        onSelectDate={(newDate) => setSelectedDate(newDate)}
      />

      {/* 3. Dual Posko Deployment Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Pos Pendopo Card */}
        <div className="bg-white p-5 sm:p-6 rounded-3xl shadow-soft border border-slate-100 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-black">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Posko Pendopo Indramayu
                </h3>
                <span className="text-[10px] text-slate-400">
                  Basis Patroli Wilayah Perkotaan & Alun-Alun
                </span>
              </div>
            </div>
            <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-600 border border-blue-100">
              Patroli Aktif
            </span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-slate-500">Regu Bertugas:</span>
              <span className="font-extrabold text-slate-900">
                {shiftData.postPendopo.teamName}
              </span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-slate-500">Komandan Regu (Danru):</span>
              <span className="font-extrabold text-slate-900">
                {shiftData.postPendopo.commanderName}
              </span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-slate-500">Personil Hadir:</span>
              <span className="font-extrabold text-emerald-600 flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5" />
                {shiftData.postPendopo.membersPresent} / {shiftData.postPendopo.membersTotal} (100%)
              </span>
            </div>
          </div>
        </div>

        {/* Pos Mako Card */}
        <div className="bg-white p-5 sm:p-6 rounded-3xl shadow-soft border border-slate-100 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-black">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Posko Mako Satpol PP
                </h3>
                <span className="text-[10px] text-slate-400">
                  Markas Komando & Siaga Panggilan Darurat
                </span>
              </div>
            </div>
            <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100">
              Siaga Markas
            </span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-slate-500">Regu Bertugas:</span>
              <span className="font-extrabold text-slate-900">
                {shiftData.postMako.teamName}
              </span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-slate-500">Komandan Regu (Danru):</span>
              <span className="font-extrabold text-slate-900">
                {shiftData.postMako.commanderName}
              </span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-slate-500">Personil Hadir:</span>
              <span className="font-extrabold text-emerald-600 flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5" />
                {shiftData.postMako.membersPresent} / {shiftData.postMako.membersTotal} (100%)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Violation Stats & SPJ Export */}
      <div className="bg-white p-5 sm:p-7 rounded-3xl shadow-soft border border-slate-100 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">
              Rekapitulasi Penindakan Pelanggaran Perda
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Statistik agregat insiden penegakan Perda selama {shiftData.shiftName} ({selectedDate})
            </p>
          </div>

          {/* Dual Action Buttons: Excel & PDF */}
          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            <button
              onClick={() =>
                exportActivityReportsToExcel(
                  reports,
                  `Rekap_${shiftData.shiftName.replace(/\s+/g, "_")}_${selectedDate}`
                )
              }
              className="bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs px-4 py-2.5 rounded-full shadow-xs flex items-center gap-2 transition-all hover:scale-105 active:scale-95 cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Unduh Excel (.xlsx)</span>
            </button>

            <button
              onClick={() => {
                if (onOpenExportPeriodModal) {
                  onOpenExportPeriodModal();
                } else {
                  generateSpjPdf({ schedules, reports });
                }
              }}
              className="bg-[#FACC15] hover:bg-[#EAB308] text-[#0F172A] font-extrabold text-xs px-5 py-2.5 rounded-full shadow-xs flex items-center gap-2 transition-all cursor-pointer hover:scale-105 active:scale-95"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Ekspor Berkas SPJ Shift (PDF)</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-center">
            <span className="text-2xl font-black text-amber-900">
              {shiftData.violationStats.penertibanPkl}
            </span>
            <div className="text-xs font-bold text-amber-800 mt-1">Penertiban PKL</div>
            <div className="text-[10px] text-amber-600 mt-0.5">Trotoar & Bahu Jalan</div>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 text-center">
            <span className="text-2xl font-black text-emerald-900">
              {shiftData.violationStats.trantibum}
            </span>
            <div className="text-xs font-bold text-emerald-800 mt-1">Trantibum & Taman</div>
            <div className="text-[10px] text-emerald-600 mt-0.5">Fasilitas Publik</div>
          </div>

          <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200/80 text-center">
            <span className="text-2xl font-black text-blue-900">
              {shiftData.violationStats.reklameLiar}
            </span>
            <div className="text-xs font-bold text-blue-800 mt-1">Reklame Liar</div>
            <div className="text-[10px] text-blue-600 mt-0.5">Spanduk Tanpa Izin</div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-center">
            <span className="text-2xl font-black text-slate-700">
              {shiftData.violationStats.mirasAsusila}
            </span>
            <div className="text-xs font-bold text-slate-800 mt-1">Miras & Asusila</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Operasi Cipta Kondisi</div>
          </div>
        </div>
      </div>
    </div>
  );
}

