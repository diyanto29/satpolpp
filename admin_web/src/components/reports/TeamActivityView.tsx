"use client";

/**
 * ============================================================================
 * [SKRIPSI - BAB 3 & 4] KOMPONEN AKTIVITAS PATROLI REGU OPERASIONAL
 * ============================================================================
 * Menampilkan audit kinerja kolektif 1 regu:
 * 1. Roster kehadiran anggota regu (Danru + Anggota).
 * 2. Daftar tilok target yang berhasil dikunjungi bersama.
 * 3. Daftar seluruh insiden/laporan kegiatan yang ditangani regu tersebut.
 */

import React, { useState, useMemo } from "react";
import {
  Users,
  Calendar,
  Clock,
  MapPin,
  CheckCircle2,
  Camera,
  Battery,
  Shield,
  Download,
  ExternalLink,
  ChevronRight,
  Search,
  X,
} from "lucide-react";
import { getTeamDailyActivity } from "@/lib/reports/reportAuditServices";
import HorizontalDateScroller from "@/components/reports/HorizontalDateScroller";

interface TeamActivityViewProps {
  onOpenReportModal: (reportId?: number) => void;
}

export default function TeamActivityView({ onOpenReportModal }: TeamActivityViewProps) {
  const todayStr = useMemo(() => new Date().toISOString().split("T")[0], []);
  const [selectedTeamId, setSelectedTeamId] = useState<number>(2);
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [incidentSearchQuery, setIncidentSearchQuery] = useState("");

  const teamData = useMemo(() => {
    return getTeamDailyActivity(selectedTeamId, selectedDate);
  }, [selectedTeamId, selectedDate]);

  const filteredIncidents = useMemo(() => {
    if (!incidentSearchQuery.trim()) return teamData.incidentReports;
    const q = incidentSearchQuery.toLowerCase();
    return teamData.incidentReports.filter(
      (inc) =>
        inc.category.toLowerCase().includes(q) ||
        inc.locationName.toLowerCase().includes(q) ||
        inc.reportedPerson.toLowerCase().includes(q) ||
        inc.reporterName.toLowerCase().includes(q) ||
        inc.actionTaken.toLowerCase().includes(q)
    );
  }, [teamData.incidentReports, incidentSearchQuery]);

  const teamsList = [
    { id: 1, name: "Regu 1" },
    { id: 2, name: "Regu 2" },
    { id: 3, name: "Regu 3" },
    { id: 4, name: "Regu 4" },
    { id: 5, name: "Regu 5" },
    { id: 6, name: "Regu 6" },
    { id: 7, name: "Regu 7" },
    { id: 8, name: "Regu 8" },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* 1. Team Selector Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-3xl shadow-soft border border-slate-100 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-slate-500" />
            <span className="text-xs font-extrabold text-slate-800">
              Pilih Regu Operasional:
            </span>
          </div>
          <span className="text-[11px] font-bold text-slate-400">
            8 Regu Roster Satpol PP
          </span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {teamsList.map((t) => {
            const isSelected = t.id === selectedTeamId;
            return (
              <button
                key={t.id}
                onClick={() => setSelectedTeamId(t.id)}
                className={`px-4 py-2 rounded-2xl text-xs font-extrabold transition-all flex items-center gap-2 cursor-pointer ${
                  isSelected
                    ? "bg-[#0F172A] text-[#FACC15] shadow-md scale-102"
                    : "bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-100"
                }`}
              >
                <span>👥 {t.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Horizontal Date Scroller */}
      <HorizontalDateScroller
        selectedDate={selectedDate}
        onSelectDate={(newDate) => setSelectedDate(newDate)}
      />

      {/* 3. Team Summary Header Card */}
      <div className="bg-white p-5 sm:p-6 rounded-3xl shadow-soft border border-slate-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#FACC15] text-[#0F172A] font-black text-lg flex items-center justify-center shadow-xs">
              👥
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black text-slate-900">
                  {teamData.teamName}
                </h2>
                <span className="text-[10px] font-bold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200">
                  {teamData.shiftName}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Komandan Regu (Danru): <b className="text-slate-800">{teamData.commanderName}</b> • Basis: {teamData.postName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-extrabold px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Kehadiran 100% ({teamData.presentMembers.length}/{teamData.totalMembers} Personil)</span>
            </span>
          </div>
        </div>

        {/* Member Rosters Grid */}
        <div className="pt-4 space-y-2">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 block">
            Daftar Personil yang Bertugas Hari Ini:
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {teamData.presentMembers.map((m) => (
              <div
                key={m.id}
                className="p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-slate-900 text-[#FACC15] flex items-center justify-center text-xs font-black">
                    {m.avatarInitials}
                  </div>
                  <div className="leading-tight">
                    <div className="text-xs font-extrabold text-slate-900 truncate max-w-[130px]">
                      {m.name}
                    </div>
                    <div className="text-[10px] text-slate-400">{m.roleTitle}</div>
                  </div>
                </div>
                <div className="text-right text-[10px]">
                  <span className="text-emerald-600 font-mono font-bold block">{m.checkInTime}</span>
                  <span className="text-slate-400 flex items-center gap-0.5 justify-end">
                    <Battery className="w-2.5 h-2.5 text-emerald-500" /> {m.battery}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4. Two Columns: Tilok Checkpoints & Incident Reports */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Kolom Kiri: Checkpoints Kunjungan Tilok (5 Cols) */}
        <div className="lg:col-span-5 bg-white p-5 sm:p-6 rounded-3xl shadow-soft border border-slate-100 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-slate-500" />
              Target Tilok Patroli Regu
            </h3>
            <span className="text-xs font-black text-emerald-600">
              {teamData.checkpointsSummary.length} Tilok Selesai
            </span>
          </div>

          <div className="space-y-2.5">
            {teamData.checkpointsSummary.map((chk, idx) => (
              <div
                key={idx}
                className="p-3 rounded-2xl bg-slate-50 hover:bg-slate-100/80 border border-slate-100 flex items-center justify-between transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[10px] font-black">
                    {idx + 1}
                  </div>
                  <div>
                    <div className="text-xs font-extrabold text-slate-900">{chk.name}</div>
                    <div className="text-[10px] text-slate-400">Patroli Cipta Kondisi</div>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-mono font-bold text-slate-700 block">
                    {chk.visitedTime}
                  </span>
                  <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.2 rounded-md">
                    Tuntas
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Kolom Kanan: Seluruh Laporan Insiden Regu (7 Cols) */}
        <div className="lg:col-span-7 bg-white p-5 sm:p-6 rounded-3xl shadow-soft border border-slate-100 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2 border-b border-slate-100">
            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5 text-rose-500" />
                Laporan Penindakan Regu ({filteredIncidents.length} dari {teamData.incidentReports.length})
              </h3>
              <span className="text-[10px] text-slate-400">Model Delegasi Regu Kolaboratif</span>
            </div>

            {/* Incident Search Bar */}
            <div className="relative w-full sm:w-56">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Cari insiden / pelanggar..."
                value={incidentSearchQuery}
                onChange={(e) => setIncidentSearchQuery(e.target.value)}
                className="w-full bg-slate-50 hover:bg-slate-100/80 focus:bg-white border border-slate-200/80 rounded-full pl-8 pr-7 py-1 text-xs text-slate-800 placeholder-slate-400 outline-none focus:ring-2 focus:ring-[#FACC15] transition-all"
              />
              {incidentSearchQuery && (
                <button
                  onClick={() => setIncidentSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {filteredIncidents.length === 0 ? (
            <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
              <p className="text-xs text-slate-500 font-medium">
                Tidak ada laporan yang cocok dengan &quot;{incidentSearchQuery}&quot;.
              </p>
              <button
                onClick={() => setIncidentSearchQuery("")}
                className="text-xs text-blue-600 font-bold hover:underline cursor-pointer"
              >
                Reset Pencarian
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredIncidents.map((inc) => (
                <div
                  key={inc.id}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 hover:bg-slate-50/80 transition-all space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase text-rose-600 bg-rose-50 px-2.5 py-0.5 rounded-full border border-rose-100">
                        {inc.category}
                      </span>
                      <span className="text-xs font-mono font-bold text-slate-500">
                        🕒 {inc.time}
                      </span>
                    </div>
                    <span className="text-[11px] font-bold text-slate-600 bg-white px-2 py-0.5 rounded-full border border-slate-200">
                      Pelapor: {inc.reporterName}
                    </span>
                  </div>

                  <div className="flex items-center gap-3.5">
                    <img
                      src={inc.photoPath}
                      alt={inc.locationName}
                      className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0 shadow-xs"
                    />
                    <div className="text-xs space-y-1">
                      <div className="font-extrabold text-slate-900">{inc.locationName}</div>
                      <div className="text-slate-600">
                        <span className="text-slate-400">Terlapor:</span> <b>{inc.reportedPerson}</b>
                      </div>
                      <div className="text-emerald-700 font-semibold text-[11px]">
                        Tindakan: {inc.actionTaken}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => onOpenReportModal(inc.id)}
                    className="w-full bg-[#FACC15] hover:bg-[#EAB308] text-[#0F172A] font-extrabold text-xs py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-98"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Lihat Foto Geotag & Verifikasi SPJ</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

