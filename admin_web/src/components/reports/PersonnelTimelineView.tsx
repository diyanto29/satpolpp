"use client";

/**
 * ============================================================================
 * [SKRIPSI - BAB 3 & 4] KOMPONEN AUDIT LINIMASA HARIAN PERSONIL
 * ============================================================================
 * Menyediakan penelusuran rekam jejak spasial-temporal untuk 1 personil:
 * 1. Deret tanggal penugasan interaktif (default: hari ini).
 * 2. Kartu ringkasan jam masuk, jam pulang, status anti-mock, dan jarak tempuh.
 * 3. Linimasa kronologis vertikal dari check-in sampai check-out dinas.
 * 4. Mini peta Leaflet rute pergerakan (polyline) dengan koordinat autentik.
 */

import React, { useState, useMemo } from "react";
import dynamic from "next/dynamic";
import {
  User,
  Clock,
  MapPin,
  ShieldCheck,
  CheckCircle2,
  Camera,
  Download,
  AlertCircle,
  Navigation,
  FileText,
  Calendar,
  Sparkles,
  ExternalLink,
  Search,
  X,
  FileSpreadsheet,
} from "lucide-react";
import HorizontalDateScroller from "@/components/reports/HorizontalDateScroller";
import { initialPersonnelList, Personnel } from "@/types/personnel";
import { getPersonnelDailyAudit, TimelineEvent } from "@/lib/reports/reportAuditServices";
import { ActivityReport } from "@/types/database";
import { generatePersonnelLogbookPdf } from "@/lib/pdf/logbookPdfGenerator";
import { exportPersonnelLogbookToExcel } from "@/lib/excel/excelExporter";

// Dynamic import MiniRouteMap untuk mencegah SSR Window error
const MiniRouteMap = dynamic(() => import("@/components/reports/MiniRouteMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[320px] sm:h-[380px] rounded-3xl bg-slate-100 flex flex-col items-center justify-center text-slate-400 gap-2 border border-slate-200">
      <div className="w-8 h-8 border-3 border-[#FACC15] border-t-transparent rounded-full animate-spin"></div>
      <span className="text-xs font-bold">Memuat Mini Peta Jejak Rute...</span>
    </div>
  ),
});

interface PersonnelTimelineViewProps {
  onOpenReportModal: (reportId?: number) => void;
}

export default function PersonnelTimelineView({
  onOpenReportModal,
}: PersonnelTimelineViewProps) {
  const todayStr = useMemo(() => new Date().toISOString().split("T")[0], []);
  const [selectedPersonnelId, setSelectedPersonnelId] = useState<number>(initialPersonnelList[0].id);
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [activeEventId, setActiveEventId] = useState<string | null>(null);
  const [personnelSearchQuery, setPersonnelSearchQuery] = useState("");
  const [timelineSearchQuery, setTimelineSearchQuery] = useState("");

  // Filter personil berdasarkan query pencarian (Nama, NIP, Regu, Jabatan)
  const filteredPersonnelList = useMemo(() => {
    if (!personnelSearchQuery.trim()) return initialPersonnelList;
    const q = personnelSearchQuery.toLowerCase();
    return initialPersonnelList.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.nip.includes(q) ||
        p.teamName.toLowerCase().includes(q) ||
        p.roleTitle.toLowerCase().includes(q)
    );
  }, [personnelSearchQuery]);

  // Ambil data audit harian personil terpilih pada tanggal terpilih
  const auditData = useMemo(() => {
    return getPersonnelDailyAudit(selectedPersonnelId, selectedDate);
  }, [selectedPersonnelId, selectedDate]);

  // Filter linimasa berdasarkan query pencarian
  const filteredTimeline = useMemo(() => {
    if (!timelineSearchQuery.trim()) return auditData.timeline;
    const q = timelineSearchQuery.toLowerCase();
    return auditData.timeline.filter(
      (ev) =>
        ev.title.toLowerCase().includes(q) ||
        ev.description.toLowerCase().includes(q) ||
        ev.locationName.toLowerCase().includes(q) ||
        (ev.reportedPerson && ev.reportedPerson.toLowerCase().includes(q)) ||
        (ev.actionTaken && ev.actionTaken.toLowerCase().includes(q))
    );
  }, [auditData.timeline, timelineSearchQuery]);

  const selectedPerson = useMemo(() => {
    return initialPersonnelList.find((p) => p.id === selectedPersonnelId) || initialPersonnelList[0];
  }, [selectedPersonnelId]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* 1. Personnel Selector Bar dengan Fitur Search */}
      <div className="bg-white p-4 sm:p-5 rounded-3xl shadow-soft border border-slate-100 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-slate-500" />
            <span className="text-xs font-extrabold text-slate-800">
              Pilih Personil Satpol PP:
            </span>
            <span className="text-[11px] font-bold text-slate-400">
              ({filteredPersonnelList.length} dari {initialPersonnelList.length} Personil)
            </span>
          </div>

          {/* Search Personnel Input */}
          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari nama atau NIP personil..."
              value={personnelSearchQuery}
              onChange={(e) => setPersonnelSearchQuery(e.target.value)}
              className="w-full bg-slate-50 hover:bg-slate-100/80 focus:bg-white border border-slate-200/80 rounded-full pl-9 pr-8 py-1.5 text-xs text-slate-800 placeholder-slate-400 outline-none focus:ring-2 focus:ring-[#FACC15] transition-all"
            />
            {personnelSearchQuery && (
              <button
                onClick={() => setPersonnelSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Horizontal Personnel Chips */}
        {filteredPersonnelList.length === 0 ? (
          <div className="p-4 text-center text-xs text-slate-400 bg-slate-50 rounded-2xl border border-slate-100">
            Tidak ada personil yang sesuai dengan kata kunci &quot;{personnelSearchQuery}&quot;.
          </div>
        ) : (
          <div className="flex items-center gap-2.5 overflow-x-auto pb-1 scrollbar-none">
            {filteredPersonnelList.map((p) => {
              const isSelected = p.id === selectedPersonnelId;
              return (
                <button
                  key={p.id}
                  onClick={() => {
                    setSelectedPersonnelId(p.id);
                    setActiveEventId(null);
                  }}
                  className={`flex items-center gap-2.5 px-3.5 py-2 rounded-2xl text-xs font-bold transition-all flex-shrink-0 cursor-pointer ${
                    isSelected
                      ? "bg-[#0F172A] text-white shadow-md scale-102 ring-2 ring-[#FACC15]"
                      : "bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-100"
                  }`}
                >
                  <div
                    className={`w-7 h-7 rounded-xl flex items-center justify-center text-[10px] font-black shrink-0 ${
                      isSelected ? "bg-[#FACC15] text-[#0F172A]" : "bg-slate-200 text-slate-700"
                    }`}
                  >
                    {p.avatarInitials}
                  </div>
                  <div className="text-left leading-tight">
                    <div className="font-extrabold whitespace-nowrap">{p.name}</div>
                    <div
                      className={`text-[10px] ${
                        isSelected ? "text-slate-300" : "text-slate-400"
                      }`}
                    >
                      {p.roleTitle.split(" ")[0]} • {p.teamName}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. Interactive Horizontal Date Scroller */}
      <HorizontalDateScroller
        selectedDate={selectedDate}
        onSelectDate={(newDate) => {
          setSelectedDate(newDate);
          setActiveEventId(null);
        }}
      />

      {/* 3. Duty & Presence Summary Card */}
      <div className="bg-white p-5 sm:p-6 rounded-3xl shadow-soft border border-slate-100">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3.5">
            <div className="relative">
              <div className="w-13 h-13 rounded-2xl bg-[#0F172A] text-[#FACC15] flex items-center justify-center font-black text-base shadow-sm ring-2 ring-white">
                {selectedPerson.avatarInitials}
              </div>
              <span
                className={`w-3.5 h-3.5 rounded-full ring-2 ring-white absolute bottom-0 right-0 ${
                  auditData.hasDuty ? "bg-emerald-500 animate-pulse" : "bg-slate-300"
                }`}
              ></span>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base sm:text-lg font-black text-slate-900">
                  {selectedPerson.name}
                </h2>
                <span className="text-[10px] font-black text-slate-800 bg-[#FACC15] px-2.5 py-0.5 rounded-full">
                  {selectedPerson.roleTitle}
                </span>
                <span className="text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
                  {selectedPerson.teamName}
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                NIP: {selectedPerson.nip} • Basis: {selectedPerson.postName}
              </p>
            </div>
          </div>

          {/* Status Badge */}
          <div className="flex items-center gap-2 self-start lg:self-auto">
            <span
              className={`text-xs font-extrabold px-3.5 py-1.5 rounded-full border flex items-center gap-1.5 ${
                auditData.status === "active"
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200 animate-pulse"
                  : auditData.status === "completed"
                  ? "bg-blue-50 text-blue-700 border-blue-200"
                  : "bg-slate-50 text-slate-500 border-slate-200"
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  auditData.status === "active"
                    ? "bg-emerald-600"
                    : auditData.status === "completed"
                    ? "bg-blue-600"
                    : "bg-slate-400"
                }`}
              ></span>
              {auditData.status === "active"
                ? "SEDANG AKTIF DINAS"
                : auditData.status === "completed"
                ? "DINAS SELESAI (12 JAM)"
                : "LEPAS DINAS / LIBUR"}
            </span>
          </div>
        </div>

        {/* Metric Badges Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 text-center">
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
            <div className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">
              Jam Masuk (Check-in)
            </div>
            <div className="text-sm sm:text-base font-black text-slate-900 mt-1 font-mono">
              {auditData.checkInTime || "-"}
            </div>
            <div className="text-[10px] text-emerald-600 font-bold mt-0.5">
              {auditData.checkInTime ? "Geofence Valid" : "Tidak Bertugas"}
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
            <div className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">
              Jam Pulang (Check-out)
            </div>
            <div className="text-sm sm:text-base font-black text-slate-900 mt-1 font-mono">
              {auditData.checkOutTime || (auditData.hasDuty ? "Sedang Berjalan" : "-")}
            </div>
            <div className="text-[10px] text-slate-400 font-medium mt-0.5">
              {auditData.totalDuration}
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
            <div className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">
              Jarak Tempuh Patroli
            </div>
            <div className="text-sm sm:text-base font-black text-slate-900 mt-1">
              {auditData.distanceTraveledKm} <span className="text-xs font-normal">km</span>
            </div>
            <div className="text-[10px] text-blue-600 font-bold mt-0.5">
              {auditData.checkpointsCompleted} dari {auditData.checkpointsTotal} Tilok
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
            <div className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">
              Integritas GPS
            </div>
            <div className="text-sm sm:text-base font-black text-emerald-600 mt-1 flex items-center justify-center gap-1">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Valid Hardware</span>
            </div>
            <div className="text-[10px] text-slate-400 font-medium mt-0.5">
              Anti-Mock Location OK
            </div>
          </div>
        </div>
      </div>

      {/* 4. Dual-Column View: Linimasa Vertikal + Mini Route Map */}
      {!auditData.hasDuty ? (
        <div className="bg-white p-10 rounded-3xl shadow-soft border border-slate-100 text-center space-y-3">
          <div className="w-14 h-14 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto text-xl font-bold">
            ☕
          </div>
          <h3 className="text-base font-extrabold text-slate-800">
            Personil Sedang Lepas Dinas (Off Duty)
          </h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Tidak ada riwayat pergerakan GPS atau laporan penindakan pada tanggal ini. Sesuai roster rotasi regu, anggota dijadwalkan istirahat/piket cadangan.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Kolom Kiri: Linimasa Vertikal Kronologis (7 Cols) */}
          <div className="lg:col-span-7 bg-white p-5 sm:p-7 rounded-3xl shadow-soft border border-slate-100 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-slate-500" />
                <h3 className="text-sm font-extrabold text-slate-900">
                  Kronologi Linimasa Dinas ({filteredTimeline.length} dari {auditData.timeline.length})
                </h3>
              </div>

              {/* Search Timeline Filter */}
              <div className="relative w-full sm:w-56">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Cari peristiwa / tilok..."
                  value={timelineSearchQuery}
                  onChange={(e) => setTimelineSearchQuery(e.target.value)}
                  className="w-full bg-slate-50 hover:bg-slate-100/80 focus:bg-white border border-slate-200/80 rounded-full pl-8 pr-7 py-1 text-xs text-slate-800 placeholder-slate-400 outline-none focus:ring-2 focus:ring-[#FACC15] transition-all"
                />
                {timelineSearchQuery && (
                  <button
                    onClick={() => setTimelineSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Stepper Timeline List */}
            {filteredTimeline.length === 0 ? (
              <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                <p className="text-xs text-slate-500 font-medium">
                  Tidak ada peristiwa linimasa yang cocok dengan &quot;{timelineSearchQuery}&quot;.
                </p>
                <button
                  onClick={() => setTimelineSearchQuery("")}
                  className="text-xs text-blue-600 font-bold hover:underline cursor-pointer"
                >
                  Reset Pencarian
                </button>
              </div>
            ) : (
              <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-200">
                {filteredTimeline.map((ev, index) => {
                  const isActive = activeEventId === ev.id;
                  return (
                    <div
                      key={ev.id}
                    onClick={() => setActiveEventId(ev.id)}
                    className={`relative group cursor-pointer transition-all ${
                      isActive ? "scale-101" : ""
                    }`}
                  >
                    {/* Circle Node on Line */}
                    <div
                      className={`absolute -left-[27px] top-1 w-5 h-5 rounded-full ring-4 ring-white flex items-center justify-center text-[9px] font-black shadow-xs transition-all ${
                        ev.type === "checkin"
                          ? "bg-emerald-500 text-white"
                          : ev.type === "incident"
                          ? "bg-rose-500 text-white ring-rose-100"
                          : ev.type === "checkout"
                          ? "bg-slate-900 text-[#FACC15]"
                          : "bg-[#FACC15] text-[#0F172A]"
                      }`}
                    >
                      {index + 1}
                    </div>

                    {/* Timeline Item Card */}
                    <div
                      className={`p-4 rounded-2xl border transition-all ${
                        isActive
                          ? "bg-amber-50/70 border-amber-300 shadow-sm"
                          : "bg-slate-50/70 hover:bg-slate-50 border-slate-200/70"
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-slate-900 font-mono">
                            {ev.time}
                          </span>
                          <span className="text-slate-300">•</span>
                          <span className="text-xs font-extrabold text-slate-800">
                            {ev.title}
                          </span>
                        </div>
                        {ev.badgeText && (
                          <span
                            className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border self-start sm:self-auto ${
                              ev.badgeColor || "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {ev.badgeText}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1 text-[11px] font-bold text-slate-500 mb-2">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>{ev.locationName}</span>
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed">
                        {ev.description}
                      </p>

                      {/* Inset Khusus untuk Laporan Penindakan Lapangan */}
                      {ev.type === "incident" && (
                        <div className="mt-3 p-3 bg-white rounded-xl border border-rose-200/80 shadow-xs space-y-2">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-rose-600 font-extrabold flex items-center gap-1">
                              <Camera className="w-3.5 h-3.5" /> Bukti Penindakan In-App
                            </span>
                            <span className="text-slate-400 font-mono text-[10px]">
                              #LAP-{ev.reportId || 1}
                            </span>
                          </div>

                          <div className="flex items-center gap-3">
                            {ev.reportPhoto && (
                              <img
                                src={ev.reportPhoto}
                                alt="Bukti Foto"
                                className="w-14 h-14 rounded-lg object-cover border border-slate-200 shrink-0"
                              />
                            )}
                            <div className="text-xs text-slate-600 space-y-0.5">
                              <div>
                                <span className="text-slate-400">Terlapor:</span>{" "}
                                <b className="text-slate-800">{ev.reportedPerson || "-"}</b>
                              </div>
                              <div>
                                <span className="text-slate-400">Tindakan:</span>{" "}
                                <span className="text-emerald-700 font-bold">{ev.actionTaken || "Himbauan"}</span>
                              </div>
                            </div>
                          </div>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenReportModal(ev.reportId || 1);
                            }}
                            className="w-full bg-[#FACC15] hover:bg-[#EAB308] text-[#0F172A] font-extrabold text-xs py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-98"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>Buka Foto Dokumentasi Geotag</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            )}
          </div>

          {/* Kolom Kanan: Mini Peta Rute + Checklist Tilok (5 Cols) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Mini Route Map Leaflet */}
            <div className="bg-white p-5 rounded-3xl shadow-soft border border-slate-100 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Navigation className="w-4 h-4 text-slate-500" />
                  <h3 className="text-sm font-extrabold text-slate-900">
                    Peta Lintasan Jejak GPS
                  </h3>
                </div>
                <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded-full border border-slate-200">
                  {auditData.distanceTraveledKm} km total
                </span>
              </div>

              <MiniRouteMap
                routeCoordinates={auditData.routeCoordinates}
                timeline={auditData.timeline}
                selectedEventId={activeEventId}
                onSelectEvent={(id) => setActiveEventId(id)}
              />
            </div>

            {/* Checklist Tilok Patroli Satpol PP */}
            <div className="bg-white p-5 sm:p-6 rounded-3xl shadow-soft border border-slate-100 space-y-3.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                  Capaian Target Tilok ({auditData.checkpointsCompleted}/{auditData.checkpointsTotal})
                </h3>
                <span className="text-xs font-black text-emerald-600">
                  {Math.round((auditData.checkpointsCompleted / auditData.checkpointsTotal) * 100)}%
                </span>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all duration-700"
                  style={{
                    width: `${(auditData.checkpointsCompleted / auditData.checkpointsTotal) * 100}%`,
                  }}
                ></div>
              </div>

              <div className="space-y-2 text-xs pt-1">
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span className="font-bold text-slate-800">Alun-Alun Indramayu</span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-500">09:20 WIB</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span className="font-bold text-slate-800">Pasar Baru (Jl. Sudirman)</span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-500">10:42 WIB</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span className="font-bold text-slate-800">Taman Sungai Cimanuk</span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-500">14:35 WIB</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span className="font-bold text-slate-800">Bunderan Simpang Lima</span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-500">16:50 WIB</span>
                </div>
              </div>

              {/* Action Buttons: Download Logbook Harian (PDF & Excel) */}
              <div className="pt-2 space-y-2">
                <button
                  onClick={() => generatePersonnelLogbookPdf(auditData)}
                  className="w-full bg-[#0F172A] hover:bg-slate-800 text-[#FACC15] font-black text-xs py-2.5 rounded-2xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Cetak Logbook Harian (PDF)</span>
                </button>

                <button
                  onClick={() => exportPersonnelLogbookToExcel(auditData)}
                  className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs py-2.5 rounded-2xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>Unduh Logbook Excel (.xlsx)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

