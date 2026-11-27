"use client";

/**
 * ============================================================================
 * [SKRIPSI - BAB 3 & 4] MASTER TITIK LOKASI (TILOK) SASARAN PATROLI
 * ============================================================================
 * Terhubung Secara Sistemik dengan:
 * 1. Sektor Posko Pangkalan (Pos Pendopo vs Pos Mako)
 * 2. Regu Penanggung Jawab Default (Regu 1 s/d 8)
 * 3. Prioritas Kerawanan Trantibum (Tinggi, Sedang, Rutin)
 * 4. Dual View Mode (Mandat UI): DataTable View (Default) & Cards View
 */

import React, { useState, useEffect, useMemo } from "react";
import Sidebar from "@/components/layout/Sidebar";
import TopHeader from "@/components/layout/TopHeader";
import ScheduleModal from "@/components/schedule/ScheduleModal";
import AddTilokModal from "@/components/tilok/AddTilokModal";
import { fetchPatrolCheckpoints } from "@/lib/supabase/services";
import { PatrolCheckpoint } from "@/types/database";
import {
  MapPin,
  Plus,
  CheckCircle2,
  Table,
  LayoutGrid,
  Filter,
  Search,
  ExternalLink,
  Shield,
  Building2,
  Users,
  AlertTriangle,
} from "lucide-react";

export default function TilokPage() {
  const [checkpoints, setCheckpoints] = useState<PatrolCheckpoint[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // View Mode: Table (default) vs Cards
  const [viewMode, setViewMode] = useState<"table" | "cards">("table");

  // Filter States
  const [sectorFilter, setSectorFilter] = useState<string>("all");
  const [teamFilter, setTeamFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const loadData = () => {
    setIsLoading(true);
    fetchPatrolCheckpoints().then((data) => {
      setCheckpoints(data);
      setIsLoading(false);
    });
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filtered Checkpoints
  const filteredCheckpoints = useMemo(() => {
    return checkpoints.filter((cp) => {
      if (sectorFilter !== "all" && cp.post_location_id !== Number(sectorFilter)) {
        return false;
      }
      if (teamFilter !== "all" && cp.assigned_team_id !== Number(teamFilter)) {
        return false;
      }
      if (priorityFilter !== "all" && cp.priority_level !== priorityFilter) {
        return false;
      }
      if (searchQuery.trim() !== "") {
        const q = searchQuery.toLowerCase();
        const name = cp.name.toLowerCase();
        const desc = (cp.description || "").toLowerCase();
        if (!name.includes(q) && !desc.includes(q)) return false;
      }
      return true;
    });
  }, [checkpoints, sectorFilter, teamFilter, priorityFilter, searchQuery]);

  // Sector Stats
  const sectorCounts = useMemo(() => {
    const pendopoCount = checkpoints.filter((cp) => cp.post_location_id === 1).length;
    const makoCount = checkpoints.filter((cp) => cp.post_location_id === 2).length;
    const highPrioCount = checkpoints.filter((cp) => cp.priority_level === "tinggi").length;
    return { pendopoCount, makoCount, highPrioCount, total: checkpoints.length };
  }, [checkpoints]);

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex">
      {/* Sidebar Navigation */}
      <Sidebar onOpenScheduleModal={() => setIsScheduleOpen(true)} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <TopHeader onOpenScheduleModal={() => setIsScheduleOpen(true)} />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1550px] w-full mx-auto space-y-6">
          {/* Header Title & Actions */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-black uppercase tracking-wider bg-[#FACC15] text-[#0F172A] px-2.5 py-0.5 rounded-full shadow-xs">
                  Sistem Zonasi Sektor & Regu
                </span>
                <span className="text-xs text-slate-400 font-semibold">•</span>
                <span className="text-xs text-slate-500 font-bold">
                  Wilayah Hukum Kabupaten Indramayu
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Master Titik Lokasi (Tilok) Patroli
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">
                Sasaran patroli wajib yang terhubung dengan posko pangkalan dan regu penanggung jawab harian.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="bg-[#0F172A] hover:bg-slate-800 text-[#FACC15] font-black text-xs px-5 py-2.5 rounded-2xl shadow-md flex items-center gap-2 transition-all hover:scale-105 active:scale-95 cursor-pointer self-start sm:self-auto"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>+ Tambah Tilok Sasaran</span>
            </button>
          </div>

          {/* 3 Summary Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Card 1: Sektor Pos Pendopo */}
            <div className="bg-white p-5 rounded-3xl shadow-soft border border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Sektor Pos Pendopo (Zona A)
                </span>
                <div className="text-2xl font-black text-slate-900 tracking-tight">
                  {sectorCounts.pendopoCount} <span className="text-xs text-slate-400 font-bold">Tilok</span>
                </div>
                <span className="text-[10px] font-bold text-blue-600 mt-0.5 block">
                  Diampu oleh Regu 1, 3, 5
                </span>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Building2 className="w-5 h-5 stroke-[2.2]" />
              </div>
            </div>

            {/* Card 2: Sektor Pos Mako */}
            <div className="bg-white p-5 rounded-3xl shadow-soft border border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Sektor Pos Mako (Zona B)
                </span>
                <div className="text-2xl font-black text-slate-900 tracking-tight">
                  {sectorCounts.makoCount} <span className="text-xs text-slate-400 font-bold">Tilok</span>
                </div>
                <span className="text-[10px] font-bold text-emerald-600 mt-0.5 block">
                  Diampu oleh Regu 2, 4, 6
                </span>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Shield className="w-5 h-5 stroke-[2.2]" />
              </div>
            </div>

            {/* Card 3: Target Prioritas Tinggi (Rawan) */}
            <div className="bg-white p-5 rounded-3xl shadow-soft border border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Prioritas Tinggi (Rawan)
                </span>
                <div className="text-2xl font-black text-rose-600 tracking-tight">
                  {sectorCounts.highPrioCount} <span className="text-xs text-slate-400 font-bold">Tilok</span>
                </div>
                <span className="text-[10px] font-bold text-rose-700 mt-0.5 block">
                  Target Operasi Penertiban PKL
                </span>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 stroke-[2.2]" />
              </div>
            </div>
          </div>

          {/* Filter Bar & View Mode Switcher */}
          <div className="bg-white rounded-3xl shadow-soft border border-slate-100 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            {/* Left: Filters */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 flex-1">
              {/* Search Box */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Cari nama tilok..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200/80 rounded-2xl pl-9 pr-3 py-2 text-xs font-medium text-slate-800 placeholder:text-slate-400 outline-none focus:border-[#FACC15] focus:bg-white transition-all"
                />
              </div>

              {/* Filter Sektor Posko */}
              <select
                value={sectorFilter}
                onChange={(e) => setSectorFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200/80 rounded-2xl px-3 py-2 text-xs font-bold text-slate-800 outline-none cursor-pointer"
              >
                <option value="all">Semua Sektor Wilayah</option>
                <option value="1">Sektor Pos Pendopo (Zona A)</option>
                <option value="2">Sektor Pos Mako (Zona B)</option>
              </select>

              {/* Filter Regu Pengampu */}
              <select
                value={teamFilter}
                onChange={(e) => setTeamFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200/80 rounded-2xl px-3 py-2 text-xs font-bold text-slate-800 outline-none cursor-pointer"
              >
                <option value="all">Semua Regu Pengampu</option>
                {[1, 2, 3, 4, 5, 6, 7, 8].map((t) => (
                  <option key={t} value={t.toString()}>
                    Regu {t}
                  </option>
                ))}
              </select>

              {/* Filter Prioritas */}
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200/80 rounded-2xl px-3 py-2 text-xs font-bold text-slate-800 outline-none cursor-pointer"
              >
                <option value="all">Semua Prioritas</option>
                <option value="tinggi">Prioritas Tinggi (Rawan)</option>
                <option value="sedang">Prioritas Sedang</option>
                <option value="rutin">Prioritas Rutin</option>
              </select>
            </div>

            {/* Right: View Mode Switcher */}
            <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-2xl border border-slate-200/80 self-end lg:self-auto shrink-0">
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

          {/* MAIN VIEW: DATATABLE VIEW (Mandat UI) */}
          {isLoading ? (
            <div className="bg-white rounded-3xl p-12 text-center shadow-soft border border-slate-100 flex flex-col items-center justify-center gap-3">
              <div className="w-10 h-10 border-4 border-[#FACC15] border-t-transparent rounded-full animate-spin"></div>
              <span className="text-xs font-bold text-slate-500">Memuat data tilok patroli...</span>
            </div>
          ) : filteredCheckpoints.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center shadow-soft border border-slate-100 space-y-2">
              <MapPin className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="text-sm font-black text-slate-800">Tidak Ada Tilok Sesuai Filter</h3>
              <p className="text-xs text-slate-400">Silakan ubah filter sektor atau regu pengampu di atas.</p>
            </div>
          ) : viewMode === "table" ? (
            <div className="bg-white rounded-3xl shadow-soft border border-slate-100 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      <th className="py-4 px-5 text-center w-12">No</th>
                      <th className="py-4 px-5">Nama Tilok & Koordinat</th>
                      <th className="py-4 px-5">Sektor Posko Terhubung</th>
                      <th className="py-4 px-5 text-center">Regu Pengampu</th>
                      <th className="py-4 px-5 text-center">Radius Deteksi</th>
                      <th className="py-4 px-5 text-center">Tingkat Kerawanan</th>
                      <th className="py-4 px-5 text-center">Status</th>
                      <th className="py-4 px-5 text-center w-28">Navigasi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                    {filteredCheckpoints.map((cp, idx) => {
                      const isPendopo = cp.post_location_id === 1;
                      const teamId = cp.assigned_team_id || (isPendopo ? 1 : 2);
                      const isPrioHigh = cp.priority_level === "tinggi";

                      return (
                        <tr key={cp.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-4 px-5 text-center font-bold text-slate-400">{idx + 1}</td>
                          <td className="py-4 px-5">
                            <div>
                              <span className="font-extrabold text-slate-900 block text-xs sm:text-sm">
                                {cp.name}
                              </span>
                              <span className="text-[11px] font-mono text-slate-400 block mt-0.5">
                                📍 {cp.latitude.toFixed(6)}, {cp.longitude.toFixed(6)}
                              </span>
                              <p className="text-[11px] text-slate-500 mt-1 line-clamp-1">
                                {cp.description || "Titik pantauan trantibum & ketertiban umum."}
                              </p>
                            </div>
                          </td>
                          <td className="py-4 px-5">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold border ${
                              isPendopo
                                ? "bg-blue-50 text-blue-700 border-blue-200"
                                : "bg-emerald-50 text-emerald-700 border-emerald-200"
                            }`}>
                              <Building2 className="w-3 h-3" />
                              {isPendopo ? "Pos Pendopo (Zona A)" : "Pos Mako (Zona B)"}
                            </span>
                          </td>
                          <td className="py-4 px-5 text-center">
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-[#0F172A] text-[#FACC15]">
                              <Users className="w-3 h-3" />
                              Regu {teamId}
                            </span>
                          </td>
                          <td className="py-4 px-5 text-center font-mono font-bold text-slate-800">
                            {cp.radius_meters} meter
                          </td>
                          <td className="py-4 px-5 text-center">
                            <span className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-extrabold ${
                              isPrioHigh
                                ? "bg-rose-100 text-rose-800 border border-rose-200"
                                : "bg-amber-100 text-amber-900 border border-amber-200"
                            }`}>
                              {isPrioHigh ? "Tinggi (Rawan)" : "Sedang / Terkendali"}
                            </span>
                          </td>
                          <td className="py-4 px-5 text-center">
                            <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-600">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Aktif Terhubung
                            </span>
                          </td>
                          <td className="py-4 px-5 text-center">
                            <a
                              href={`https://www.google.com/maps?q=${cp.latitude},${cp.longitude}`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 hover:bg-[#FACC15] hover:text-[#0F172A] rounded-xl text-[11px] font-bold text-slate-700 transition-colors"
                            >
                              <span>Buka Maps</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            /* CARDS GRID VIEW */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {filteredCheckpoints.map((tilok, idx) => {
                const isPendopo = tilok.post_location_id === 1;
                const teamId = tilok.assigned_team_id || (isPendopo ? 1 : 2);
                const isPrioHigh = tilok.priority_level === "tinggi";

                return (
                  <div
                    key={tilok.id}
                    className="bg-white p-5 rounded-3xl shadow-soft border border-slate-100 space-y-3 relative group"
                  >
                    <div className="flex items-center justify-between">
                      <div className="w-8 h-8 rounded-2xl bg-[#0F172A] text-[#FACC15] flex items-center justify-center font-black text-xs">
                        {idx + 1}
                      </div>
                      <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${
                        isPrioHigh
                          ? "bg-rose-50 text-rose-700 border-rose-200"
                          : "bg-amber-50 text-amber-800 border-amber-200"
                      }`}>
                        {isPrioHigh ? "Prioritas Tinggi" : "Prioritas Sedang"}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900 leading-tight">{tilok.name}</h3>
                      <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                        📍 {tilok.latitude.toFixed(5)}, {tilok.longitude.toFixed(5)}
                      </p>
                    </div>

                    <div className="space-y-1.5 pt-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400 font-medium">Sektor Posko:</span>
                        <span className="font-extrabold text-slate-800 text-[11px]">
                          {isPendopo ? "Pos Pendopo (A)" : "Pos Mako (B)"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400 font-medium">Regu Pengampu:</span>
                        <span className="font-black text-[#0F172A] bg-amber-100 px-2 py-0.2 rounded-md text-[10px]">
                          Regu {teamId}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400 font-medium">Radius Patroli:</span>
                        <span className="font-mono font-bold text-slate-600 text-[11px]">
                          {tilok.radius_meters} meter
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed bg-slate-50 p-2.5 rounded-2xl border border-slate-100 text-[11px]">
                      {tilok.description || "Titik rawan ketertiban umum dan pantauan kegiatan masyarakat."}
                    </p>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                      <span className="text-emerald-600 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Terhubung
                      </span>
                      <a
                        href={`https://www.google.com/maps?q=${tilok.latitude},${tilok.longitude}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-600 hover:underline font-bold flex items-center gap-0.5"
                      >
                        Buka Maps <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>

      <AddTilokModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onTilokCreated={loadData}
      />

      <ScheduleModal isOpen={isScheduleOpen} onClose={() => setIsScheduleOpen(false)} />
    </div>
  );
}
