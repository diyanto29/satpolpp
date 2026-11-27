"use client";

import React, { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Sidebar from "@/components/layout/Sidebar";
import TopHeader from "@/components/layout/TopHeader";
import ScheduleModal from "@/components/schedule/ScheduleModal";
import ShiftModal from "@/components/master/ShiftModal";
import TeamModal from "@/components/master/TeamModal";
import PostLocationModal from "@/components/master/PostLocationModal";
import PositionModal from "@/components/master/PositionModal";
import TeamMembersModal from "@/components/master/TeamMembersModal";
import {
  fetchShifts,
  deleteShift,
  ShiftItem,
  fetchTeams,
  deleteTeam,
  TeamItem,
  fetchPostLocations,
  deletePostLocation,
  PostLocationItem,
  defaultPositions,
  PositionItem,
  fetchUsers,
} from "@/lib/supabase/services";
import {
  Clock,
  Users,
  MapPin,
  Award,
  Plus,
  Search,
  Edit2,
  Trash2,
  CheckCircle2,
  Shield,
  Building2,
  Briefcase,
  ChevronRight,
  Sparkles,
  Table2,
  LayoutGrid,
  Crown,
} from "lucide-react";

type MasterTab = "shift" | "regu" | "posko" | "jabatan";

const avatarColors = [
  "bg-emerald-100 text-emerald-800 border-emerald-300",
  "bg-purple-100 text-purple-800 border-purple-300",
  "bg-blue-100 text-blue-800 border-blue-300",
  "bg-amber-100 text-amber-900 border-amber-300",
  "bg-rose-100 text-rose-800 border-rose-300",
  "bg-indigo-100 text-indigo-800 border-indigo-300",
];

function MasterDataContent({ initialTab }: { initialTab?: MasterTab }) {
  const searchParams = useSearchParams();
  const tabParam = (searchParams?.get("tab") as MasterTab) || initialTab || "shift";
  const [activeTab, setActiveTab] = useState<MasterTab>(tabParam);
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Data States
  const [shifts, setShifts] = useState<ShiftItem[]>([]);
  const [teams, setTeams] = useState<TeamItem[]>([]);
  const [postLocations, setPostLocations] = useState<PostLocationItem[]>([]);
  const [positions, setPositions] = useState<PositionItem[]>(defaultPositions);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal States
  const [isShiftModalOpen, setIsShiftModalOpen] = useState(false);
  const [editingShift, setEditingShift] = useState<ShiftItem | null>(null);

  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState<TeamItem | null>(null);

  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<PostLocationItem | null>(null);

  const [isPositionModalOpen, setIsPositionModalOpen] = useState(false);
  const [editingPosition, setEditingPosition] = useState<PositionItem | null>(null);

  // Team Members Modal State (Unified Modal)
  const [selectedTeamForMembers, setSelectedTeamForMembers] = useState<TeamItem | null>(null);
  const [isTeamMembersModalOpen, setIsTeamMembersModalOpen] = useState(false);

  const handleOpenTeamMembers = (team: TeamItem) => {
    setSelectedTeamForMembers(team);
    setIsTeamMembersModalOpen(true);
  };

  // Load all master data
  const loadAllMasterData = async () => {
    setLoading(true);
    try {
      const [shiftsData, teamsData, postsData, usersData] = await Promise.all([
        fetchShifts(),
        fetchTeams(),
        fetchPostLocations(),
        fetchUsers(),
      ]);
      setShifts(shiftsData);
      setTeams(teamsData);
      setPostLocations(postsData);
      setUsers(usersData || []);

      // Load positions from localStorage if edited
      if (typeof window !== "undefined") {
        try {
          const savedPos = localStorage.getItem("satpolpp_master_positions");
          if (savedPos) setPositions(JSON.parse(savedPos));
        } catch (e) {
          // ignore
        }
      }
    } catch (err) {
      console.warn("Failed loading master data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllMasterData();
  }, []);

  useEffect(() => {
    const qTab = searchParams.get("tab") as MasterTab;
    if (qTab && ["shift", "regu", "posko", "jabatan"].includes(qTab)) {
      setActiveTab(qTab);
    }
  }, [searchParams]);

  // Handlers for Shift
  const handleDeleteShift = async (id: number) => {
    if (confirm("Apakah Anda yakin ingin menghapus shift dinas ini?")) {
      await deleteShift(id);
      loadAllMasterData();
    }
  };

  // Handlers for Team
  const handleDeleteTeam = async (id: number) => {
    if (confirm("Apakah Anda yakin ingin menghapus regu ini?")) {
      await deleteTeam(id);
      loadAllMasterData();
    }
  };

  // Handlers for Post Location
  const handleDeletePost = async (id: number) => {
    if (confirm("Apakah Anda yakin ingin menghapus posko ini?")) {
      await deletePostLocation(id);
      loadAllMasterData();
    }
  };

  // Handlers for Position
  const handleSavePosition = (pos: PositionItem) => {
    const exists = positions.find((p) => p.id === pos.id);
    let updated: PositionItem[];
    if (exists) {
      updated = positions.map((p) => (p.id === pos.id ? pos : p));
    } else {
      updated = [...positions, pos];
    }
    setPositions(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem("satpolpp_master_positions", JSON.stringify(updated));
    }
  };

  const handleDeletePosition = (id: string) => {
    if (confirm("Apakah Anda yakin ingin menghapus jabatan ini?")) {
      const updated = positions.filter((p) => p.id !== id);
      setPositions(updated);
      if (typeof window !== "undefined") {
        localStorage.setItem("satpolpp_master_positions", JSON.stringify(updated));
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex">
      {/* Sidebar Navigation */}
      <Sidebar onOpenScheduleModal={() => setIsScheduleOpen(true)} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <TopHeader onOpenScheduleModal={() => setIsScheduleOpen(true)} />

        <main className="flex-1 p-6 sm:p-8 max-w-[1550px] w-full mx-auto space-y-6">
          {/* Header & Title */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                  Pusat Master Data Satpol PP
                </h1>
                <span className="text-xs bg-[#FACC15] text-slate-950 font-black px-3 py-1 rounded-full shadow-xs">
                  Sistem Terintegrasi
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Kelola master shift kerja, regu operasional dinas, titik posko penjagaan, dan struktur jabatan dinas.
              </p>
            </div>

            {/* Quick Action Button depending on Active Tab */}
            <div>
              {activeTab === "shift" && (
                <button
                  onClick={() => {
                    setEditingShift(null);
                    setIsShiftModalOpen(true);
                  }}
                  className="bg-[#FACC15] hover:bg-amber-400 text-slate-950 font-black text-xs px-5 py-2.5 rounded-2xl shadow-sm hover:shadow-md transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-slate-950" />
                  <span>+ Tambah Shift Dinas</span>
                </button>
              )}
              {activeTab === "regu" && (
                <button
                  onClick={() => {
                    setEditingTeam(null);
                    setIsTeamModalOpen(true);
                  }}
                  className="bg-[#FACC15] hover:bg-amber-400 text-slate-950 font-black text-xs px-5 py-2.5 rounded-2xl shadow-sm hover:shadow-md transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-slate-950" />
                  <span>+ Tambah Regu Operasional</span>
                </button>
              )}
              {activeTab === "posko" && (
                <button
                  onClick={() => {
                    setEditingPost(null);
                    setIsPostModalOpen(true);
                  }}
                  className="bg-[#FACC15] hover:bg-amber-400 text-slate-950 font-black text-xs px-5 py-2.5 rounded-2xl shadow-sm hover:shadow-md transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-slate-950" />
                  <span>+ Tambah Posko Dinas</span>
                </button>
              )}
              {activeTab === "jabatan" && (
                <button
                  onClick={() => {
                    setEditingPosition(null);
                    setIsPositionModalOpen(true);
                  }}
                  className="bg-[#FACC15] hover:bg-amber-400 text-slate-950 font-black text-xs px-5 py-2.5 rounded-2xl shadow-sm hover:shadow-md transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-slate-950" />
                  <span>+ Tambah Jabatan Dinas</span>
                </button>
              )}
            </div>
          </div>

          {/* 4 Master Data Main Tabs (Shipora Pill Style) */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <button
              onClick={() => {
                setActiveTab("shift");
                setSearchQuery("");
              }}
              className={`px-4.5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2.5 flex-shrink-0 cursor-pointer ${
                activeTab === "shift"
                  ? "bg-[#0F172A] text-[#FACC15] shadow-sm scale-102"
                  : "bg-white text-slate-600 hover:bg-slate-50 border border-slate-200/80"
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>Jadwal Shift Dinas</span>
              <span className="text-[10px] opacity-75 font-normal">({shifts.length})</span>
            </button>

            <button
              onClick={() => {
                setActiveTab("regu");
                setSearchQuery("");
              }}
              className={`px-4.5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2.5 flex-shrink-0 cursor-pointer ${
                activeTab === "regu"
                  ? "bg-[#0F172A] text-[#FACC15] shadow-sm scale-102"
                  : "bg-white text-slate-600 hover:bg-slate-50 border border-slate-200/80"
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Regu Operasional</span>
              <span className="text-[10px] opacity-75 font-normal">({teams.length})</span>
            </button>

            <button
              onClick={() => {
                setActiveTab("posko");
                setSearchQuery("");
              }}
              className={`px-4.5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2.5 flex-shrink-0 cursor-pointer ${
                activeTab === "posko"
                  ? "bg-[#0F172A] text-[#FACC15] shadow-sm scale-102"
                  : "bg-white text-slate-600 hover:bg-slate-50 border border-slate-200/80"
              }`}
            >
              <Building2 className="w-4 h-4" />
              <span>Area Penempatan Posko</span>
              <span className="text-[10px] opacity-75 font-normal">({postLocations.length})</span>
            </button>

            <button
              onClick={() => {
                setActiveTab("jabatan");
                setSearchQuery("");
              }}
              className={`px-4.5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2.5 flex-shrink-0 cursor-pointer ${
                activeTab === "jabatan"
                  ? "bg-[#0F172A] text-[#FACC15] shadow-sm scale-102"
                  : "bg-white text-slate-600 hover:bg-slate-50 border border-slate-200/80"
              }`}
            >
              <Award className="w-4 h-4" />
              <span>Master Jabatan & Peran</span>
              <span className="text-[10px] opacity-75 font-normal">({positions.length})</span>
            </button>
          </div>

          {/* Search Box & View Mode Toggle (Shipora Standard) */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder={`Cari dalam data ${activeTab}...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white border border-slate-200/80 rounded-2xl pl-11 pr-4 py-2.5 text-xs font-medium text-slate-800 placeholder-slate-400 shadow-xs focus:outline-none focus:border-amber-400 transition-all"
              />
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center gap-1 bg-white p-1 rounded-2xl border border-slate-200/80 shadow-xs shrink-0 self-end sm:self-auto">
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  viewMode === "table"
                    ? "bg-[#0F172A] text-[#FACC15] shadow-xs"
                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                }`}
                title="Tampilan Tabel (DataTable)"
              >
                <Table2 className="w-3.5 h-3.5" />
                <span>Tabel Data</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  viewMode === "grid"
                    ? "bg-[#0F172A] text-[#FACC15] shadow-xs"
                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                }`}
                title="Tampilan Grid Kartu"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Kartu Grid</span>
              </button>
            </div>
          </div>

          {/* TAB 1: SHIFT DINAS */}
          {activeTab === "shift" && (
            <>
              {viewMode === "table" ? (
                <div className="bg-white rounded-3xl shadow-soft border border-slate-100 overflow-hidden animate-fade-in">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                          <th className="py-3.5 px-5">Nama Shift Dinas</th>
                          <th className="py-3.5 px-5">Jam Mulai</th>
                          <th className="py-3.5 px-5">Jam Selesai</th>
                          <th className="py-3.5 px-5">Durasi Piket</th>
                          <th className="py-3.5 px-5">Status Roster</th>
                          <th className="py-3.5 px-5 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100/80 text-xs">
                        {shifts
                          .filter((s) => s.name.toLowerCase().includes(searchQuery.toLowerCase()))
                          .map((shift) => (
                            <tr key={shift.id} className="hover:bg-amber-50/20 transition-colors">
                              <td className="py-3.5 px-5">
                                <div className="flex items-center gap-3">
                                  <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center font-black border border-amber-200 shrink-0">
                                    <Clock className="w-4 h-4 text-amber-600" />
                                  </div>
                                  <div>
                                    <h4 className="font-extrabold text-slate-900">{shift.name}</h4>
                                    <span className="text-[10px] text-slate-400">ID Shift: #{shift.id}</span>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3.5 px-5 font-mono font-bold text-slate-800">
                                {shift.start_time.slice(0, 5)} WIB
                              </td>
                              <td className="py-3.5 px-5 font-mono font-bold text-slate-800">
                                {shift.end_time.slice(0, 5)} WIB
                              </td>
                              <td className="py-3.5 px-5 text-slate-600 font-medium">
                                12 Jam Kerja
                              </td>
                              <td className="py-3.5 px-5">
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                  Aktif Penjadwalan
                                </span>
                              </td>
                              <td className="py-3.5 px-5 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    onClick={() => {
                                      setEditingShift(shift);
                                      setIsShiftModalOpen(true);
                                    }}
                                    className="w-8 h-8 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 flex items-center justify-center text-slate-600 hover:text-slate-900 transition-all cursor-pointer"
                                    title="Edit Shift"
                                  >
                                    <Edit2 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteShift(shift.id)}
                                    className="w-8 h-8 rounded-xl bg-slate-50 hover:bg-rose-50 border border-slate-200/80 flex items-center justify-center text-rose-500 hover:text-rose-700 transition-all cursor-pointer"
                                    title="Hapus Shift"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-fade-in">
                  {shifts
                    .filter((s) => s.name.toLowerCase().includes(searchQuery.toLowerCase()))
                    .map((shift) => (
                      <div
                        key={shift.id}
                        className="bg-white p-5 rounded-3xl shadow-soft border border-slate-100 space-y-4 hover:shadow-md transition-all"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center font-black border border-amber-200">
                              <Clock className="w-5 h-5 text-amber-600" />
                            </div>
                            <div>
                              <h3 className="text-sm font-extrabold text-slate-900">{shift.name}</h3>
                              <span className="text-[10px] font-bold text-slate-400">
                                ID Shift: #{shift.id}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => {
                                setEditingShift(shift);
                                setIsShiftModalOpen(true);
                              }}
                              className="w-8 h-8 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200/80 flex items-center justify-center text-slate-600 transition-all cursor-pointer"
                              title="Edit Shift"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteShift(shift.id)}
                              className="w-8 h-8 rounded-full bg-slate-50 hover:bg-rose-50 border border-slate-200/80 flex items-center justify-center text-rose-500 transition-all cursor-pointer"
                              title="Hapus Shift"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                          <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                              Jam Mulai
                            </span>
                            <span className="text-xs font-black text-slate-900 font-mono">
                              {shift.start_time.slice(0, 5)} WIB
                            </span>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-300" />
                          <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                              Jam Selesai
                            </span>
                            <span className="text-xs font-black text-slate-900 font-mono">
                              {shift.end_time.slice(0, 5)} WIB
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                              Aktif Roster
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </>
          )}

          {/* TAB 2: REGU OPERASIONAL */}
          {activeTab === "regu" && (
            <>
              {viewMode === "table" ? (
                <div className="bg-white rounded-3xl shadow-soft border border-slate-100 overflow-hidden animate-fade-in">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                          <th className="py-3.5 px-5">Nama Regu</th>
                          <th className="py-3.5 px-5">Komandan Regu (Danru)</th>
                          <th className="py-3.5 px-5">Kekuatan Personil</th>
                          <th className="py-3.5 px-5">Keterangan & Wilayah</th>
                          <th className="py-3.5 px-5">Status Rotasi</th>
                          <th className="py-3.5 px-5 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100/80 text-xs">
                        {teams
                          .filter((t) => t.name.toLowerCase().includes(searchQuery.toLowerCase()))
                          .map((team) => {
                            const danru = users.find(
                              (u) =>
                                u.team_id === team.id &&
                                (u.position_title?.toLowerCase().includes("danru") ||
                                  u.name.toLowerCase().includes("danru"))
                            );
                            const teamMembers = users.filter((u) => u.team_id === team.id);

                            return (
                              <tr key={team.id} className="hover:bg-amber-50/20 transition-colors">
                                <td className="py-3.5 px-5">
                                  <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-xl bg-[#0F172A] text-[#FACC15] flex items-center justify-center font-black text-xs shrink-0">
                                      <Users className="w-4 h-4 text-[#FACC15]" />
                                    </div>
                                    <div>
                                      <h4 className="font-extrabold text-slate-900">{team.name}</h4>
                                      <span className="text-[10px] text-slate-400">Regu ID: #{team.id}</span>
                                    </div>
                                  </div>
                                </td>
                                <td className="py-3.5 px-5">
                                  {danru ? (
                                    <div className="flex items-center gap-2.5">
                                      <div className="w-8 h-8 rounded-full bg-[#FACC15]/20 border border-[#FACC15] flex items-center justify-center font-bold text-slate-950 text-xs shrink-0 shadow-xs">
                                        👑
                                      </div>
                                      <div>
                                        <div className="font-extrabold text-slate-900 flex items-center gap-1.5">
                                          <span>{danru.name}</span>
                                          <span className="text-[9px] bg-[#FACC15] text-slate-950 font-black px-1.5 py-0.2 rounded-full">
                                            Danru
                                          </span>
                                        </div>
                                        <span className="text-[10px] text-slate-400 font-mono">
                                          NIP: {danru.nip}
                                        </span>
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="flex items-center gap-1.5 text-slate-400">
                                      <span className="text-xs">⚪</span>
                                      <span className="text-[11px] italic">Belum ditentukan</span>
                                    </div>
                                  )}
                                </td>
                                <td className="py-3.5 px-5">
                                  <button
                                    type="button"
                                    onClick={() => handleOpenTeamMembers(team)}
                                    className="group flex items-center gap-2.5 p-1.5 px-2.5 rounded-2xl hover:bg-amber-100/50 border border-transparent hover:border-amber-200 transition-all cursor-pointer text-left"
                                    title={`Klik untuk melihat detail ${teamMembers.length} anggota ${team.name}`}
                                  >
                                    {/* Stacked Circular Avatars */}
                                    <div className="flex items-center -space-x-2 shrink-0">
                                      {teamMembers.slice(0, 2).map((member, i) => {
                                        const color = avatarColors[(member.id || i) % avatarColors.length];
                                        const isUserDanru = member.id === danru?.id;
                                        const initials = member.name
                                          ? member.name
                                              .split(" ")
                                              .map((n: string) => n[0])
                                              .slice(0, 2)
                                              .join("")
                                              .toUpperCase()
                                          : "ST";

                                        return (
                                          <div
                                            key={member.id}
                                            className={`w-7 h-7 rounded-full border-2 border-white flex items-center justify-center font-bold text-[9px] shadow-xs relative transition-transform group-hover:scale-105 ${color}`}
                                            title={`${member.name} (${member.position_title || "Anggota"})`}
                                          >
                                            {initials}
                                            {isUserDanru && (
                                              <span className="text-[8px] absolute -top-1 -right-0.5">👑</span>
                                            )}
                                          </div>
                                        );
                                      })}

                                      {/* +N Badge */}
                                      {teamMembers.length > 2 && (
                                        <div className="w-7 h-7 rounded-full border-2 border-white bg-slate-100 text-slate-700 flex items-center justify-center font-black text-[10px] shadow-xs group-hover:bg-[#FACC15] group-hover:text-slate-950 transition-colors">
                                          +{teamMembers.length - 2}
                                        </div>
                                      )}

                                      {teamMembers.length === 0 && (
                                        <div className="w-7 h-7 rounded-full border-2 border-white bg-slate-100 text-slate-400 flex items-center justify-center font-bold text-[9px]">
                                          0
                                        </div>
                                      )}
                                    </div>

                                    {/* Text Pill */}
                                    <span className="text-xs font-bold text-slate-700 group-hover:text-amber-950 flex items-center gap-0.5">
                                      <span>{teamMembers.length} Anggota</span>
                                      <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-amber-800 group-hover:translate-x-0.5 transition-transform" />
                                    </span>
                                  </button>
                                </td>
                                <td className="py-3.5 px-5 text-slate-600 max-w-xs text-xs">
                                  {team.description || "Regu Operasional Satpol PP Indramayu"}
                                </td>
                                <td className="py-3.5 px-5">
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-50 text-blue-700 border border-blue-200">
                                    Regu Operasional
                                  </span>
                                </td>
                                <td className="py-3.5 px-5 text-right">
                                  <div className="flex items-center justify-end gap-1.5">
                                    <button
                                      onClick={() => {
                                        setEditingTeam(team);
                                        setIsTeamModalOpen(true);
                                      }}
                                      className="w-8 h-8 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 flex items-center justify-center text-slate-600 hover:text-slate-900 transition-all cursor-pointer"
                                      title="Edit Regu"
                                    >
                                      <Edit2 className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      onClick={() => handleDeleteTeam(team.id)}
                                      className="w-8 h-8 rounded-xl bg-slate-50 hover:bg-rose-50 border border-slate-200/80 flex items-center justify-center text-rose-500 hover:text-rose-700 transition-all cursor-pointer"
                                      title="Hapus Regu"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in">
                  {teams
                    .filter((t) => t.name.toLowerCase().includes(searchQuery.toLowerCase()))
                    .map((team) => {
                      const danru = users.find(
                        (u) =>
                          u.team_id === team.id &&
                          (u.position_title?.toLowerCase().includes("danru") ||
                            u.name.toLowerCase().includes("danru"))
                      );
                      const teamMembers = users.filter((u) => u.team_id === team.id);

                      return (
                        <div
                          key={team.id}
                          className="bg-white p-5 rounded-3xl shadow-soft border border-slate-100 space-y-3.5 hover:shadow-md transition-all flex flex-col justify-between"
                        >
                          <div className="space-y-3">
                            <div className="flex items-start justify-between">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-2xl bg-[#0F172A] text-[#FACC15] flex items-center justify-center font-black">
                                  <Users className="w-5 h-5 text-[#FACC15]" />
                                </div>
                                <div>
                                  <h3 className="text-sm font-extrabold text-slate-900">{team.name}</h3>
                                  <span className="text-[10px] font-bold text-slate-400">
                                    Regu #{team.id}
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => {
                                    setEditingTeam(team);
                                    setIsTeamModalOpen(true);
                                  }}
                                  className="w-7 h-7 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200/80 flex items-center justify-center text-slate-600 transition-all cursor-pointer"
                                  title="Edit Regu"
                                >
                                  <Edit2 className="w-3 h-3" />
                                </button>
                                <button
                                  onClick={() => handleDeleteTeam(team.id)}
                                  className="w-7 h-7 rounded-full bg-slate-50 hover:bg-rose-50 border border-slate-200/80 flex items-center justify-center text-rose-500 transition-all cursor-pointer"
                                  title="Hapus Regu"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>

                            {/* Block Komandan Regu (Danru) */}
                            <div className="p-3 bg-amber-50/70 border border-amber-200/80 rounded-2xl flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-xl bg-[#FACC15] text-slate-950 flex items-center justify-center font-black text-sm shrink-0 shadow-xs">
                                👑
                              </div>
                              <div className="flex-1 min-w-0">
                                <span className="text-[9px] font-bold text-amber-800 uppercase tracking-wider block">
                                  Komandan Regu (Danru)
                                </span>
                                <span className="font-extrabold text-xs text-slate-900 block truncate">
                                  {danru ? danru.name : "Belum ditentukan"}
                                </span>
                                {danru && (
                                  <span className="text-[10px] text-slate-500 font-mono block">
                                    NIP: {danru.nip}
                                  </span>
                                )}
                              </div>
                            </div>

                            <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-2xl border border-slate-100 min-h-[50px] line-clamp-2">
                              {team.description || "Regu Operasional Satpol PP Indramayu"}
                            </p>
                          </div>

                          <div className="flex items-center justify-between text-[11px] pt-2 border-t border-slate-100">
                            <span className="text-slate-400 font-medium">Anggota Regu:</span>
                            <button
                              type="button"
                              onClick={() => handleOpenTeamMembers(team)}
                              className="group flex items-center gap-1.5 p-1 px-2 rounded-xl bg-slate-50 hover:bg-amber-100/60 border border-slate-200/80 hover:border-amber-300 transition-all cursor-pointer"
                              title={`Klik untuk melihat detail ${teamMembers.length} anggota ${team.name}`}
                            >
                              {/* Stacked Circular Avatars */}
                              <div className="flex items-center -space-x-1.5 shrink-0">
                                {teamMembers.slice(0, 2).map((member, i) => {
                                  const color = avatarColors[(member.id || i) % avatarColors.length];
                                  const isUserDanru = member.id === danru?.id;
                                  const initials = member.name
                                    ? member.name
                                        .split(" ")
                                        .map((n: string) => n[0])
                                        .slice(0, 2)
                                        .join("")
                                        .toUpperCase()
                                    : "ST";

                                  return (
                                    <div
                                      key={member.id}
                                      className={`w-6 h-6 rounded-full border-2 border-white flex items-center justify-center font-bold text-[8px] shadow-xs relative ${color}`}
                                    >
                                      {initials}
                                      {isUserDanru && (
                                        <span className="text-[7px] absolute -top-1 -right-0.5">👑</span>
                                      )}
                                    </div>
                                  );
                                })}
                                {teamMembers.length > 2 && (
                                  <div className="w-6 h-6 rounded-full border-2 border-white bg-slate-100 text-slate-700 flex items-center justify-center font-black text-[9px] shadow-xs group-hover:bg-[#FACC15] group-hover:text-slate-950 transition-colors">
                                    +{teamMembers.length - 2}
                                  </div>
                                )}
                                {teamMembers.length === 0 && (
                                  <div className="w-6 h-6 rounded-full border-2 border-white bg-slate-100 text-slate-400 flex items-center justify-center font-bold text-[8px]">
                                    0
                                  </div>
                                )}
                              </div>

                              <span className="font-extrabold text-[11px] text-slate-800 group-hover:text-amber-950 flex items-center gap-0.5">
                                <span>{teamMembers.length} Personil</span>
                                <ChevronRight className="w-3 h-3 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                              </span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </>
          )}

          {/* TAB 3: AREA PENEMPATAN POSKO */}
          {activeTab === "posko" && (
            <>
              {viewMode === "table" ? (
                <div className="bg-white rounded-3xl shadow-soft border border-slate-100 overflow-hidden animate-fade-in">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                          <th className="py-3.5 px-5">Nama Posko Penjagaan</th>
                          <th className="py-3.5 px-5">Alamat Lokasi</th>
                          <th className="py-3.5 px-5">Koordinat (Latitude, Longitude)</th>
                          <th className="py-3.5 px-5">Radius Geofence</th>
                          <th className="py-3.5 px-5 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100/80 text-xs">
                        {postLocations
                          .filter(
                            (p) =>
                              p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                              (p.address && p.address.toLowerCase().includes(searchQuery.toLowerCase()))
                          )
                          .map((pos) => (
                            <tr key={pos.id} className="hover:bg-amber-50/20 transition-colors">
                              <td className="py-3.5 px-5">
                                <div className="flex items-center gap-3">
                                  <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-black border border-blue-200 shrink-0">
                                    <MapPin className="w-4 h-4 text-blue-600" />
                                  </div>
                                  <div>
                                    <h4 className="font-extrabold text-slate-900">{pos.name}</h4>
                                    <span className="text-[10px] text-slate-400">Posko ID: #{pos.id}</span>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3.5 px-5 text-slate-600 max-w-sm">
                                {pos.address || "Kabupaten Indramayu"}
                              </td>
                              <td className="py-3.5 px-5 font-mono text-xs text-slate-700">
                                <span>{pos.latitude.toFixed(4)}, {pos.longitude.toFixed(4)}</span>
                              </td>
                              <td className="py-3.5 px-5">
                                <span className="bg-[#0F172A] text-[#FACC15] font-black text-[10px] px-2.5 py-1 rounded-full">
                                  {pos.radius_meters} Meter
                                </span>
                              </td>
                              <td className="py-3.5 px-5 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    onClick={() => {
                                      setEditingPost(pos);
                                      setIsPostModalOpen(true);
                                    }}
                                    className="w-8 h-8 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 flex items-center justify-center text-slate-600 hover:text-slate-900 transition-all cursor-pointer"
                                  >
                                    <Edit2 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => handleDeletePost(pos.id)}
                                    className="w-8 h-8 rounded-xl bg-slate-50 hover:bg-rose-50 border border-slate-200/80 flex items-center justify-center text-rose-500 hover:text-rose-700 transition-all cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 animate-fade-in">
                  {postLocations
                    .filter(
                      (p) =>
                        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        (p.address && p.address.toLowerCase().includes(searchQuery.toLowerCase()))
                    )
                    .map((pos) => (
                      <div
                        key={pos.id}
                        className="bg-white p-5 rounded-3xl shadow-soft border border-slate-100 space-y-4 hover:shadow-md transition-all"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-black border border-blue-200">
                              <MapPin className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                              <h3 className="text-sm font-extrabold text-slate-900">{pos.name}</h3>
                              <span className="text-[10px] font-bold text-slate-400">
                                Radius Geofence: {pos.radius_meters}m
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => {
                                setEditingPost(pos);
                                setIsPostModalOpen(true);
                              }}
                              className="w-8 h-8 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200/80 flex items-center justify-center text-slate-600 transition-all cursor-pointer"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeletePost(pos.id)}
                              className="w-8 h-8 rounded-full bg-slate-50 hover:bg-rose-50 border border-slate-200/80 flex items-center justify-center text-rose-500 transition-all cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-2xl border border-slate-100 leading-relaxed">
                          {pos.address || "Lokasi posko penjagaan dinas Kabupaten Indramayu"}
                        </p>

                        <div className="grid grid-cols-2 gap-2 text-[11px] font-mono bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-slate-700">
                          <div>Lat: <b>{pos.latitude.toFixed(4)}</b></div>
                          <div>Lng: <b>{pos.longitude.toFixed(4)}</b></div>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </>
          )}

          {/* TAB 4: MASTER JABATAN & PERAN */}
          {activeTab === "jabatan" && (
            <>
              {viewMode === "table" ? (
                <div className="bg-white rounded-3xl shadow-soft border border-slate-100 overflow-hidden animate-fade-in">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                          <th className="py-3.5 px-5">Nama Jabatan Dinas</th>
                          <th className="py-3.5 px-5">Kategori Penugasan</th>
                          <th className="py-3.5 px-5">Hak Akses Sistem</th>
                          <th className="py-3.5 px-5">Uraian Tugas & Wewenang</th>
                          <th className="py-3.5 px-5 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100/80 text-xs">
                        {positions
                          .filter(
                            (p) =>
                              p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                              p.category.toLowerCase().includes(searchQuery.toLowerCase())
                          )
                          .map((pos) => (
                            <tr key={pos.id} className="hover:bg-amber-50/20 transition-colors">
                              <td className="py-3.5 px-5">
                                <div className="flex items-center gap-3">
                                  <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center font-black border border-amber-200 shrink-0">
                                    <Award className="w-4 h-4 text-amber-600" />
                                  </div>
                                  <div>
                                    <h4 className="font-extrabold text-slate-900">{pos.title}</h4>
                                    <span className="text-[10px] text-slate-400">Kode: {pos.id}</span>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3.5 px-5">
                                <span className="bg-slate-100 text-slate-700 font-extrabold text-[11px] px-2.5 py-1 rounded-xl">
                                  {pos.category}
                                </span>
                              </td>
                              <td className="py-3.5 px-5">
                                <span className="bg-[#0F172A] text-[#FACC15] font-black text-[10px] uppercase px-2.5 py-1 rounded-full">
                                  {pos.role_level}
                                </span>
                              </td>
                              <td className="py-3.5 px-5 text-slate-600 max-w-md">
                                {pos.description}
                              </td>
                              <td className="py-3.5 px-5 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    onClick={() => {
                                      setEditingPosition(pos);
                                      setIsPositionModalOpen(true);
                                    }}
                                    className="w-8 h-8 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 flex items-center justify-center text-slate-600 hover:text-slate-900 transition-all cursor-pointer"
                                  >
                                    <Edit2 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => handleDeletePosition(pos.id)}
                                    className="w-8 h-8 rounded-xl bg-slate-50 hover:bg-rose-50 border border-slate-200/80 flex items-center justify-center text-rose-500 hover:text-rose-700 transition-all cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 animate-fade-in">
                  {positions
                    .filter(
                      (p) =>
                        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        p.category.toLowerCase().includes(searchQuery.toLowerCase())
                    )
                    .map((pos) => (
                      <div
                        key={pos.id}
                        className="bg-white p-5 rounded-3xl shadow-soft border border-slate-100 space-y-4 hover:shadow-md transition-all"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center font-black border border-amber-200">
                              <Award className="w-5 h-5 text-amber-600" />
                            </div>
                            <div>
                              <h3 className="text-sm font-extrabold text-slate-900">{pos.title}</h3>
                              <span className="text-[10px] font-bold text-slate-400">
                                Kategori: {pos.category}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => {
                                setEditingPosition(pos);
                                setIsPositionModalOpen(true);
                              }}
                              className="w-8 h-8 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200/80 flex items-center justify-center text-slate-600 transition-all cursor-pointer"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeletePosition(pos.id)}
                              className="w-8 h-8 rounded-full bg-slate-50 hover:bg-rose-50 border border-slate-200/80 flex items-center justify-center text-rose-500 transition-all cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-2xl border border-slate-100 leading-relaxed min-h-[50px]">
                          {pos.description}
                        </p>

                        <div className="flex items-center justify-between text-xs pt-1">
                          <span className="text-slate-400 text-[11px]">Akses Aplikasi:</span>
                          <span className="font-extrabold text-[10px] uppercase bg-[#0F172A] text-[#FACC15] px-2.5 py-0.5 rounded-full">
                            {pos.role_level}
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Modals */}
      <ShiftModal
        isOpen={isShiftModalOpen}
        onClose={() => setIsShiftModalOpen(false)}
        onSuccess={loadAllMasterData}
        shiftToEdit={editingShift}
      />

      <TeamModal
        isOpen={isTeamModalOpen}
        onClose={() => setIsTeamModalOpen(false)}
        onSuccess={loadAllMasterData}
        teamToEdit={editingTeam}
        users={users}
      />

      <PostLocationModal
        isOpen={isPostModalOpen}
        onClose={() => setIsPostModalOpen(false)}
        onSuccess={loadAllMasterData}
        postToEdit={editingPost}
      />

      <PositionModal
        isOpen={isPositionModalOpen}
        onClose={() => setIsPositionModalOpen(false)}
        onSuccess={(pos) => handleSavePosition(pos)}
        positionToEdit={editingPosition}
      />

      <ScheduleModal isOpen={isScheduleOpen} onClose={() => setIsScheduleOpen(false)} />

      {/* Modal Terpadu: Daftar Anggota Regu & Slide-in Profil Personil (1 Modal Melebar) */}
      <TeamMembersModal
        isOpen={isTeamMembersModalOpen}
        onClose={() => setIsTeamMembersModalOpen(false)}
        team={selectedTeamForMembers}
        members={users.filter((u) => u.team_id === selectedTeamForMembers?.id)}
        allUsers={users}
        onRefreshData={loadAllMasterData}
      />
    </div>
  );
}

export default function MasterDataPage({
  initialTab,
}: {
  initialTab?: MasterTab;
}) {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center text-xs text-slate-400 font-bold">
          Memuat Pusat Master Data Satpol PP...
        </div>
      }
    >
      <MasterDataContent initialTab={initialTab} />
    </React.Suspense>
  );
}