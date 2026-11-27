"use client";

import React, { useState, useEffect } from "react";
import Sidebar from "@/components/layout/Sidebar";
import TopHeader from "@/components/layout/TopHeader";
import ScheduleModal from "@/components/schedule/ScheduleModal";
import InvitePersonnelModal from "@/components/personnel/InvitePersonnelModal";
import EditPersonnelModal from "@/components/personnel/EditPersonnelModal";
import ShareInviteModal from "@/components/personnel/ShareInviteModal";
import { fetchUsers, fetchTeams, TeamItem } from "@/lib/supabase/services";
import {
  Users,
  Phone,
  Star,
  ShieldCheck,
  MapPin,
  Search,
  UserPlus,
  Mail,
  CheckCircle2,
  Clock,
  Send,
  Edit3,
  Sparkles,
  Info,
  ChevronRight,
  ShieldAlert,
  Table2,
  LayoutGrid,
  Shield,
  Filter,
  UserCheck,
} from "lucide-react";

/**
 * ============================================================================
 * [SKRIPSI - BAB 3 & 4] MODUL MANAJEMEN USER & DATA PERSONIL DINAS
 * ============================================================================
 * Berfokus murni pada User Management (Manajemen Identitas Pengguna & Otorisasi):
 *   1. Manajemen Akun Google Auth (OAuth 2.0 Gmail) tanpa repot password manual.
 *   2. Manajemen Jabatan Dinas & Hak Akses Aplikasi (Admin Web vs Anggota Mobile).
 *   3. Penugasan Regu Fleksibel (Dynamic Teams) tanpa batasan kaku.
 *   4. Komunikasi Cepat via Integrasi WhatsApp API Gateway.
 */

interface Member {
  id: number;
  name: string;
  nip: string;
  email: string;
  role: string;
  roleTitle: string;
  phone: string;
  status: "Berdinas (Aktif)" | "Menunggu Shift" | "Lepas Dinas";
  inviteStatus: "invited" | "active" | "inactive";
  post: string;
  rating: number;
  attendancePct: number;
  teamId: number;
  teamName: string;
}

const defaultPersonnelList: Member[] = [
  { id: 101, teamId: 1, teamName: "Regu 1", name: "Bripka Hendra", nip: "199001012015011001", email: "hendra.satpolpp@gmail.com", role: "anggota", roleTitle: "Danru (Komandan Regu)", phone: "081234567801", status: "Berdinas (Aktif)", inviteStatus: "active", post: "Pos Pendopo Indramayu", rating: 4.9, attendancePct: 100 },
  { id: 102, teamId: 1, teamName: "Regu 1", name: "Agus Santoso, S.AP", nip: "199202022016021002", email: "agus.santoso.satpolpp@gmail.com", role: "anggota", roleTitle: "Anggota Patroli", phone: "081234567802", status: "Berdinas (Aktif)", inviteStatus: "active", post: "Pos Pendopo Indramayu", rating: 4.8, attendancePct: 96 },
  { id: 103, teamId: 1, teamName: "Regu 1", name: "Dedi Riswanto", nip: "199303032017031003", email: "dedi.riswanto.satpolpp@gmail.com", role: "anggota", roleTitle: "Anggota Siaga Pos", phone: "081234567803", status: "Berdinas (Aktif)", inviteStatus: "invited", post: "Pos Pendopo Indramayu", rating: 4.7, attendancePct: 95 },
  { id: 104, teamId: 1, teamName: "Regu 1", name: "Deni Setiawan", nip: "199404042018041004", email: "deni.setiawan.satpolpp@gmail.com", role: "anggota", roleTitle: "Anggota Siaga Pos", phone: "081234567804", status: "Berdinas (Aktif)", inviteStatus: "active", post: "Pos Pendopo Indramayu", rating: 4.8, attendancePct: 98 },
  { id: 201, teamId: 2, teamName: "Regu 2", name: "Bripka Dedi Kurniawan", nip: "199105052015021005", email: "dedi.kurniawan.satpolpp@gmail.com", role: "anggota", roleTitle: "Danru (Komandan Regu)", phone: "081234567805", status: "Berdinas (Aktif)", inviteStatus: "active", post: "Pos Mako Satpol PP", rating: 4.9, attendancePct: 98 },
  { id: 202, teamId: 2, teamName: "Regu 2", name: "Rahmat Hidayat", nip: "199306062016031006", email: "rahmat.hidayat.satpolpp@gmail.com", role: "anggota", roleTitle: "Anggota Patroli", phone: "081234567806", status: "Berdinas (Aktif)", inviteStatus: "active", post: "Pos Mako Satpol PP", rating: 4.8, attendancePct: 97 },
  { id: 301, teamId: 3, teamName: "Regu 3", name: "Bripka Fajar Siddiq", nip: "199207072017041007", email: "fajar.siddiq.satpolpp@gmail.com", role: "anggota", roleTitle: "Danru (Komandan Regu)", phone: "081234567807", status: "Menunggu Shift", inviteStatus: "active", post: "Pos Pendopo Indramayu", rating: 4.8, attendancePct: 96 },
  { id: 401, teamId: 4, teamName: "Regu 4", name: "Bripka Gunawan", nip: "199308082018051008", email: "gunawan.satpolpp@gmail.com", role: "anggota", roleTitle: "Danru (Komandan Regu)", phone: "081234567808", status: "Menunggu Shift", inviteStatus: "invited", post: "Pos Mako Satpol PP", rating: 4.7, attendancePct: 94 },
  { id: 501, teamId: 5, teamName: "Regu 5", name: "Bripka Hari Prasetyo", nip: "199409092019061009", email: "hari.prasetyo.satpolpp@gmail.com", role: "anggota", roleTitle: "Danru (Komandan Regu)", phone: "081234567809", status: "Lepas Dinas", inviteStatus: "active", post: "Pos Pendopo Indramayu", rating: 4.9, attendancePct: 100 },
  { id: 601, teamId: 6, teamName: "Regu 6", name: "Bripka Indra Wijaya", nip: "199510102020071010", email: "indra.wijaya.satpolpp@gmail.com", role: "anggota", roleTitle: "Danru (Komandan Regu)", phone: "081234567810", status: "Lepas Dinas", inviteStatus: "invited", post: "Pos Mako Satpol PP", rating: 4.8, attendancePct: 95 },
  { id: 701, teamId: 7, teamName: "Regu 7", name: "Bripka Joko Susilo", nip: "199611112021081011", email: "joko.susilo.satpolpp@gmail.com", role: "anggota", roleTitle: "Danru (Komandan Regu)", phone: "081234567811", status: "Lepas Dinas", inviteStatus: "active", post: "Pos Pendopo Indramayu", rating: 4.8, attendancePct: 97 },
  { id: 801, teamId: 8, teamName: "Regu 8", name: "Bripka Krisna Bayu", nip: "199712122022091012", email: "krisna.bayu.satpolpp@gmail.com", role: "anggota", roleTitle: "Danru (Komandan Regu)", phone: "081234567812", status: "Lepas Dinas", inviteStatus: "invited", post: "Pos Mako Satpol PP", rating: 4.9, attendancePct: 99 },
];

export default function PersonilPage() {
  const [roleTab, setRoleTab] = useState<"all" | "anggota" | "admin" | "pimpinan">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "invited">("all");
  const [selectedTeamFilter, setSelectedTeamFilter] = useState<number | "all">("all");
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");
  const [personnelList, setPersonnelList] = useState<Member[]>(defaultPersonnelList);
  const [teams, setTeams] = useState<TeamItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  // Modal States
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [sharingMember, setSharingMember] = useState<Member | null>(null);

  const loadPersonnel = async () => {
    try {
      const [dbUsers, dbTeams] = await Promise.all([fetchUsers(), fetchTeams()]);
      if (dbTeams) setTeams(dbTeams);

      if (dbUsers && dbUsers.length > 0) {
        const merged: Member[] = dbUsers.map((u: any) => {
          const teamId = u.team_id || 1;
          const isDanru =
            u.name.toLowerCase().includes("danru") ||
            u.position_title?.toLowerCase().includes("danru");

          const roleTitle =
            u.position_title ||
            (u.role === "admin"
              ? "Administrator Web"
              : u.role === "pimpinan"
              ? "Pimpinan / Kasatpol PP"
              : isDanru
              ? `Danru (Komandan Regu)`
              : "Anggota Patroli");

          return {
            id: u.id,
            teamId: teamId,
            teamName: u.team?.name || (teamId ? `Regu ${teamId}` : "Belum Ada Regu"),
            name: u.name,
            nip: u.nip || "-",
            email: u.email || `${u.name.toLowerCase().replace(/[^a-z0-9]/g, "")}@gmail.com`,
            role: u.role || "anggota",
            roleTitle: roleTitle,
            phone: u.phone || "081234567890",
            status: "Berdinas (Aktif)",
            inviteStatus: u.invite_status || (u.id <= 6 ? "active" : "invited"),
            post: teamId % 2 === 1 ? "Pos Pendopo Indramayu" : "Pos Mako Satpol PP",
            rating: 4.8,
            attendancePct: 97,
          };
        });
        setPersonnelList(merged);
      }
    } catch (e) {
      console.warn("Using fallback personnel list");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPersonnel();
  }, []);

  // Filter Data Berdasarkan Role, Status Akun, Regu Fleksibel, dan Pencarian
  const filteredMembers = personnelList.filter((m) => {
    // 1. Filter Role/Kategori Pengguna
    const matchesRole =
      roleTab === "all"
        ? true
        : roleTab === "admin"
        ? m.role === "admin"
        : roleTab === "pimpinan"
        ? m.role === "pimpinan"
        : m.role === "anggota" || !m.role;

    // 2. Filter Status Akun Google Auth
    const matchesStatus =
      statusFilter === "all"
        ? true
        : statusFilter === "active"
        ? m.inviteStatus === "active"
        : m.inviteStatus === "invited";

    // 3. Filter Regu Fleksibel (opsional jika admin ingin memfilter regu tertentu)
    const matchesTeam =
      selectedTeamFilter === "all" ? true : m.teamId === selectedTeamFilter;

    // 4. Filter Pencarian Text
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      m.name.toLowerCase().includes(q) ||
      m.nip.includes(q) ||
      m.email.toLowerCase().includes(q) ||
      m.phone.includes(q) ||
      m.roleTitle.toLowerCase().includes(q) ||
      m.teamName.toLowerCase().includes(q);

    return matchesRole && matchesStatus && matchesTeam && matchesSearch;
  });

  // KPI Metrics Manajemen User
  const totalOfficers = personnelList.length;
  const activeGoogleCount = personnelList.filter((m) => m.inviteStatus === "active").length;
  const pendingInviteCount = personnelList.filter((m) => m.inviteStatus === "invited").length;
  const adminCount = personnelList.filter((m) => m.role === "admin" || m.role === "pimpinan").length;

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex">
      {/* Sidebar Navigation */}
      <Sidebar onOpenScheduleModal={() => setIsScheduleOpen(true)} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <TopHeader onOpenScheduleModal={() => setIsScheduleOpen(true)} />

        <main className="flex-1 p-6 sm:p-8 max-w-[1550px] w-full mx-auto space-y-6">
          {/* =========================================================================
              HEADER UTAMA: TITLE & UNDANG PETUGAS CTA
          ========================================================================== */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                  Manajemen Data Personil
                </h1>
                <span className="text-xs bg-[#FACC15] text-slate-950 px-3 py-1 rounded-full font-black shadow-xs">
                  {totalOfficers} Petugas Terdaftar
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Pusat pengelolaan akun petugas, kredensial Google Auth, jabatan kedinasan, dan hak akses aplikasi dinas.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsInviteOpen(true)}
                className="bg-[#0F172A] hover:bg-slate-800 text-[#FACC15] font-black text-xs px-5 py-2.5 rounded-2xl shadow-sm transition-all flex items-center gap-2 cursor-pointer hover:scale-102 active:scale-98"
              >
                <UserPlus className="w-4 h-4 text-[#FACC15]" />
                <span>+ Daftarkan Personil (Invite Gmail)</span>
              </button>
            </div>
          </div>

          {/* =========================================================================
              4 KPI SUMMARY CARDS (FOKUS USER MANAGEMENT)
          ========================================================================== */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1: Total Anggota Terdaftar */}
            <div className="bg-white p-5 rounded-3xl shadow-soft border border-slate-100 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Total Personil Terdaftar
                </p>
                <h3 className="text-2xl font-black text-slate-900 mt-1">{totalOfficers}</h3>
                <p className="text-[11px] text-slate-500 font-medium mt-1">
                  Database Satpol PP Indramayu
                </p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-[#0F172A] text-[#FACC15] flex items-center justify-center font-black shadow-xs">
                <Users className="w-6 h-6" />
              </div>
            </div>

            {/* Card 2: Aktif (Google Sign-In) */}
            <div className="bg-white p-5 rounded-3xl shadow-soft border border-slate-100 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Aktif (Google Sign-In)
                </p>
                <h3 className="text-2xl font-black text-emerald-600 mt-1">{activeGoogleCount}</h3>
                <p className="text-[11px] text-emerald-700 font-medium mt-1">
                  Kredensial dinas terverifikasi
                </p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-black border border-emerald-100 shadow-2xs">
                <CheckCircle2 className="w-6 h-6" />
              </div>
            </div>

            {/* Card 3: Menunggu Login Google */}
            <div className="bg-white p-5 rounded-3xl shadow-soft border border-slate-100 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Menunggu Aktivasi
                </p>
                <h3 className="text-2xl font-black text-amber-600 mt-1">{pendingInviteCount}</h3>
                <p className="text-[11px] text-amber-700 font-medium mt-1">
                  Tautan undangan siap dikirim
                </p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-black border border-amber-100 shadow-2xs">
                <Clock className="w-6 h-6" />
              </div>
            </div>

            {/* Card 4: Staf & Administrator Web */}
            <div className="bg-white p-5 rounded-3xl shadow-soft border border-slate-100 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Hak Akses Admin / Mako
                </p>
                <h3 className="text-2xl font-black text-blue-600 mt-1">{adminCount}</h3>
                <p className="text-[11px] text-slate-500 font-medium mt-1">
                  Staf Pengawas & Pimpinan
                </p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-black border border-blue-100 shadow-2xs">
                <ShieldCheck className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* =========================================================================
              BANNER INFORMASI AUTENTIKASI GOOGLE
          ========================================================================== */}
          <div className="p-4.5 bg-gradient-to-r from-slate-900 to-slate-800 rounded-3xl text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-[#FACC15] flex items-center justify-center text-slate-950 font-black text-base shrink-0 shadow-sm">
                G
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-black tracking-wide text-white uppercase">
                    Otorisasi Akun Google (Gmail) Kedinasan
                  </h4>
                  <span className="text-[10px] bg-emerald-500/30 text-emerald-300 font-bold px-2 py-0.5 rounded-full border border-emerald-500/40">
                    SSO Terpusat
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-0.5">
                  Petugas login langsung dengan tombol <b>&quot;Masuk dengan Google&quot;</b> pada aplikasi Android tanpa perlu menghafal kata sandi manual.
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsInviteOpen(true)}
              className="bg-white/10 hover:bg-white/20 text-[#FACC15] border border-[#FACC15]/30 font-extrabold text-xs px-4 py-2 rounded-2xl transition-all flex items-center gap-1.5 self-start md:self-auto cursor-pointer shrink-0"
            >
              <span>+ Daftarkan Email Petugas</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* =========================================================================
              KONTROL FILTER PENGGUNA (ROLE, STATUS, PENCARIAN & VIEW MODE)
          ========================================================================== */}
          <div className="space-y-3.5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              {/* 1. Tab Kategori Role Pengguna */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                <button
                  onClick={() => setRoleTab("all")}
                  className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
                    roleTab === "all"
                      ? "bg-[#0F172A] text-[#FACC15] shadow-xs"
                      : "bg-white text-slate-600 hover:bg-slate-50 border border-slate-200/80"
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Semua Petugas</span>
                  <span className="text-[10px] opacity-75">({personnelList.length})</span>
                </button>

                <button
                  onClick={() => setRoleTab("anggota")}
                  className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
                    roleTab === "anggota"
                      ? "bg-[#0F172A] text-[#FACC15] shadow-xs"
                      : "bg-white text-slate-600 hover:bg-slate-50 border border-slate-200/80"
                  }`}
                >
                  <span>Anggota Mobile (Android)</span>
                  <span className="text-[10px] opacity-75">
                    ({personnelList.filter((m) => m.role === "anggota" || !m.role).length})
                  </span>
                </button>

                <button
                  onClick={() => setRoleTab("admin")}
                  className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
                    roleTab === "admin"
                      ? "bg-[#0F172A] text-[#FACC15] shadow-xs"
                      : "bg-white text-slate-600 hover:bg-slate-50 border border-slate-200/80"
                  }`}
                >
                  <Shield className="w-3.5 h-3.5 text-blue-400" />
                  <span>Administrator Web</span>
                  <span className="text-[10px] opacity-75">
                    ({personnelList.filter((m) => m.role === "admin").length})
                  </span>
                </button>

                <button
                  onClick={() => setRoleTab("pimpinan")}
                  className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
                    roleTab === "pimpinan"
                      ? "bg-[#0F172A] text-[#FACC15] shadow-xs"
                      : "bg-white text-slate-600 hover:bg-slate-50 border border-slate-200/80"
                  }`}
                >
                  <span>👑 Pimpinan</span>
                  <span className="text-[10px] opacity-75">
                    ({personnelList.filter((m) => m.role === "pimpinan").length})
                  </span>
                </button>
              </div>

              {/* 2. Filter Status Akun & Regu Fleksibel */}
              <div className="flex items-center gap-2 flex-wrap">
                {/* Filter Regu Dinamis (Fleksibel) */}
                <select
                  value={selectedTeamFilter}
                  onChange={(e) =>
                    setSelectedTeamFilter(
                      e.target.value === "all" ? "all" : Number(e.target.value)
                    )
                  }
                  className="bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-700 focus:outline-none focus:border-amber-400 transition-all cursor-pointer shadow-2xs"
                >
                  <option value="all">Semua Regu (Fleksibel)</option>
                  {teams.length > 0
                    ? teams.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))
                    : [1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                        <option key={n} value={n}>
                          Regu {n}
                        </option>
                      ))}
                </select>

                {/* Filter Status Akun */}
                <div className="flex items-center bg-slate-100 p-1 rounded-xl gap-1 text-xs font-bold">
                  <button
                    onClick={() => setStatusFilter("all")}
                    className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                      statusFilter === "all"
                        ? "bg-white text-slate-900 shadow-xs"
                        : "text-slate-600 hover:bg-slate-200/50"
                    }`}
                  >
                    Semua
                  </button>
                  <button
                    onClick={() => setStatusFilter("active")}
                    className={`px-3 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
                      statusFilter === "active"
                        ? "bg-emerald-600 text-white shadow-xs"
                        : "text-slate-600 hover:bg-slate-200/50"
                    }`}
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Aktif ({activeGoogleCount})</span>
                  </button>
                  <button
                    onClick={() => setStatusFilter("invited")}
                    className={`px-3 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
                      statusFilter === "invited"
                        ? "bg-amber-500 text-slate-950 font-black shadow-xs"
                        : "text-slate-600 hover:bg-slate-200/50"
                    }`}
                  >
                    <Clock className="w-3 h-3" />
                    <span>Menunggu ({pendingInviteCount})</span>
                  </button>
                </div>
              </div>
            </div>

            {/* 3. Search Bar & View Mode Toggle */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Cari berdasarkan nama personil, NIP, email Google (Gmail), atau jabatan..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white border border-slate-200/80 rounded-2xl pl-11 pr-4 py-2.5 text-xs font-medium text-slate-800 placeholder-slate-400 shadow-xs focus:outline-none focus:border-amber-400 transition-all"
                />
              </div>

              {/* View Mode Toggle: Table View (Default) vs Card Grid */}
              <div className="flex items-center gap-1 bg-white p-1 rounded-2xl border border-slate-200/80 shadow-xs shrink-0 self-end sm:self-auto">
                <button
                  type="button"
                  onClick={() => setViewMode("table")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    viewMode === "table"
                      ? "bg-[#0F172A] text-[#FACC15] shadow-xs"
                      : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                  title="Tampilan Tabel Data"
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
          </div>

          {/* =========================================================================
              VIEW MODE 1: SHIPORA DATATABLE (DEFAULT)
          ========================================================================== */}
          {viewMode === "table" && (
            <div className="bg-white rounded-3xl shadow-soft border border-slate-100 overflow-hidden animate-fade-in">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      <th className="py-3.5 px-5">Personil & NIP</th>
                      <th className="py-3.5 px-5">Akun Google (Gmail)</th>
                      <th className="py-3.5 px-5">Jabatan Dinas</th>
                      <th className="py-3.5 px-5">Regu Penugasan</th>
                      <th className="py-3.5 px-5">Hak Akses Sistem</th>
                      <th className="py-3.5 px-5">Status Akun</th>
                      <th className="py-3.5 px-5 text-right">Aksi Cepat</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100/80 text-xs">
                    {filteredMembers.map((member) => (
                      <tr key={member.id} className="hover:bg-amber-50/20 transition-colors group">
                        {/* Personil & NIP */}
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-3">
                            <div className="relative shrink-0">
                              <div className="w-9 h-9 rounded-xl bg-[#0F172A] text-[#FACC15] flex items-center justify-center font-black text-xs shadow-xs">
                                {member.name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                              </div>
                              <span
                                className={`w-2.5 h-2.5 rounded-full ring-2 ring-white absolute -bottom-0.5 -right-0.5 ${
                                  member.inviteStatus === "active" ? "bg-emerald-500 animate-pulse" : "bg-amber-400"
                                }`}
                              />
                            </div>
                            <div>
                              <h4 className="font-extrabold text-slate-900 leading-snug">{member.name}</h4>
                              <span className="text-[10px] font-mono text-slate-400 block">NIP: {member.nip}</span>
                            </div>
                          </div>
                        </td>

                        {/* Email Google */}
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-1.5 font-mono text-xs text-slate-700">
                            <span className="w-5 h-5 rounded-md bg-amber-100/80 text-amber-800 flex items-center justify-center text-[10px] font-black shrink-0">
                              G
                            </span>
                            <span className="truncate max-w-[190px]">{member.email}</span>
                          </div>
                        </td>

                        {/* Jabatan */}
                        <td className="py-3.5 px-5">
                          <span className="bg-amber-50 text-amber-900 border border-amber-200/80 font-bold text-[11px] px-2.5 py-1 rounded-xl whitespace-nowrap">
                            {member.roleTitle}
                          </span>
                        </td>

                        {/* Regu Fleksibel */}
                        <td className="py-3.5 px-5">
                          <span className="bg-slate-100 text-slate-800 font-extrabold text-[11px] px-2.5 py-1 rounded-xl whitespace-nowrap">
                            {member.teamName}
                          </span>
                        </td>

                        {/* Hak Akses Sistem */}
                        <td className="py-3.5 px-5">
                          <span
                            className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full whitespace-nowrap ${
                              member.role === "admin"
                                ? "bg-blue-50 text-blue-700 border border-blue-200"
                                : member.role === "pimpinan"
                                ? "bg-purple-50 text-purple-700 border border-purple-200"
                                : "bg-slate-100 text-slate-700 border border-slate-200"
                            }`}
                          >
                            {member.role === "admin"
                              ? "Web Administrator"
                              : member.role === "pimpinan"
                              ? "Pimpinan Eksekutif"
                              : "Android Mobile App"}
                          </span>
                        </td>

                        {/* Status Otorisasi */}
                        <td className="py-3.5 px-5">
                          {member.inviteStatus === "active" ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              Aktif (Google Auth)
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-amber-50 text-amber-800 border border-amber-200 whitespace-nowrap">
                              <Clock className="w-3 h-3 text-amber-600" />
                              Menunggu Login
                            </span>
                          )}
                        </td>

                        {/* Aksi Cepat */}
                        <td className="py-3.5 px-5 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => setSharingMember(member)}
                              className="w-8 h-8 rounded-xl bg-slate-900 hover:bg-slate-800 text-[#FACC15] flex items-center justify-center transition-all cursor-pointer shadow-xs"
                              title="Salin / Bagikan Link Undangan Google"
                            >
                              <Send className="w-3.5 h-3.5" />
                            </button>
                            <a
                              href={`https://wa.me/${member.phone.replace(/^0/, "62")}?text=Halo%20Rekan%20Satpol%20PP%20${encodeURIComponent(member.name)}`}
                              target="_blank"
                              rel="noreferrer"
                              className="w-8 h-8 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 flex items-center justify-center transition-all cursor-pointer"
                              title="Hubungi via WhatsApp"
                            >
                              <Phone className="w-3.5 h-3.5" />
                            </a>
                            <button
                              onClick={() => setEditingMember(member)}
                              className="w-8 h-8 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 flex items-center justify-center text-slate-600 hover:text-slate-900 transition-all cursor-pointer"
                              title="Edit Data Personil"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Table Footer */}
              <div className="p-4 px-5 bg-slate-50/60 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
                <span>
                  Menampilkan <b>{filteredMembers.length}</b> dari total <b>{totalOfficers}</b> personil terdaftar
                </span>
                <span className="text-[11px] text-slate-400 font-medium">
                  Satpol PP Kabupaten Indramayu • Google Auth Sync
                </span>
              </div>
            </div>
          )}

          {/* =========================================================================
              VIEW MODE 2: CARDS GRID VIEW
          ========================================================================== */}
          {viewMode === "grid" && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 animate-fade-in">
              {filteredMembers.map((member) => (
                <div
                  key={member.id}
                  className="bg-white p-5 rounded-3xl shadow-soft border border-slate-100 hover:shadow-md transition-all space-y-4 relative group"
                >
                  {/* Header Anggota */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <div className="w-12 h-12 rounded-2xl bg-[#0F172A] text-[#FACC15] flex items-center justify-center font-black text-sm ring-2 ring-slate-100 shadow-xs">
                          {member.name
                            .split(" ")
                            .map((n) => n[0])
                            .slice(0, 2)
                            .join("")}
                        </div>
                        <span
                          className={`w-3.5 h-3.5 rounded-full ring-2 ring-white absolute -bottom-0.5 -right-0.5 ${
                            member.inviteStatus === "active"
                              ? "bg-emerald-500 animate-pulse"
                              : "bg-amber-400"
                          }`}
                          title={member.inviteStatus === "active" ? "Aktif Google Auth" : "Menunggu Aktivasi"}
                        ></span>
                      </div>

                      <div>
                        <h3 className="text-sm font-extrabold text-slate-900 leading-tight">
                          {member.name}
                        </h3>
                        <p className="text-[10px] font-mono font-bold text-slate-400 mt-0.5">
                          NIP: {member.nip}
                        </p>
                        <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                          <span className="text-[10px] font-black text-slate-800 bg-slate-100 px-2 py-0.5 rounded-full">
                            {member.teamName}
                          </span>
                          <span className="text-[10px] font-extrabold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                            {member.roleTitle}
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => setEditingMember(member)}
                      className="w-8 h-8 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200/80 flex items-center justify-center text-slate-500 hover:text-slate-900 transition-all cursor-pointer"
                      title="Edit Data Personil"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Badge Email Gmail & Status Otorisasi */}
                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                        <Mail className="w-3 h-3 text-slate-400" /> Akun Google
                      </span>
                      {member.inviteStatus === "active" ? (
                        <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <CheckCircle2 className="w-2.5 h-2.5" /> Aktif
                        </span>
                      ) : (
                        <span className="text-[10px] font-extrabold text-amber-800 bg-amber-100/70 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <Clock className="w-2.5 h-2.5" /> Menunggu
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-mono font-bold text-slate-800 truncate">
                      {member.email}
                    </p>
                  </div>

                  {/* Detail Kontak & Akses */}
                  <div className="space-y-1.5 text-xs text-slate-600 bg-slate-50/60 p-3 rounded-2xl border border-slate-100/80">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Hak Akses:</span>
                      <b className="text-slate-800">
                        {member.role === "admin"
                          ? "Web Administrator"
                          : member.role === "pimpinan"
                          ? "Pimpinan Eksekutif"
                          : "Android Mobile App"}
                      </b>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Nomor WhatsApp:</span>
                      <b className="text-slate-800 font-mono">{member.phone}</b>
                    </div>
                  </div>

                  {/* Card Actions: Bagikan Link Google & Kontak */}
                  <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100">
                    <button
                      onClick={() => setSharingMember(member)}
                      className="flex items-center justify-center gap-1.5 bg-[#0F172A] hover:bg-slate-800 text-[#FACC15] text-[11px] font-black py-2 px-3 rounded-xl transition-all cursor-pointer shadow-xs"
                    >
                      <Send className="w-3 h-3" />
                      <span>Bagikan Link</span>
                    </button>

                    <a
                      href={`https://wa.me/${member.phone.replace(/^0/, "62")}?text=Halo%20Rekan%20Satpol%20PP%20${encodeURIComponent(member.name)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[11px] font-bold py-2 px-3 rounded-xl transition-all cursor-pointer"
                    >
                      <Phone className="w-3 h-3" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}

          {filteredMembers.length === 0 && (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 space-y-3">
              <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-slate-800">
                Tidak ada personil yang sesuai pencarian
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Coba gunakan kata kunci nama lain atau klik tombol di bawah untuk mendaftarkan personil baru.
              </p>
              <button
                onClick={() => setIsInviteOpen(true)}
                className="bg-[#FACC15] text-slate-950 font-black text-xs px-5 py-2 rounded-xl transition-all inline-flex items-center gap-2 cursor-pointer mt-2"
              >
                <UserPlus className="w-3.5 h-3.5" />
                Daftarkan Personil Baru
              </button>
            </div>
          )}
        </main>
      </div>

      {/* Modal Undang Personil Baru via Email (Gmail) */}
      <InvitePersonnelModal
        isOpen={isInviteOpen}
        onClose={() => setIsInviteOpen(false)}
        onSuccess={loadPersonnel}
      />

      {/* Modal Edit Data & Regu Personil */}
      <EditPersonnelModal
        isOpen={!!editingMember}
        onClose={() => setEditingMember(null)}
        onSuccess={loadPersonnel}
        member={editingMember}
      />

      {/* Modal Bagikan Undangan Google */}
      <ShareInviteModal
        isOpen={!!sharingMember}
        onClose={() => setSharingMember(null)}
        member={sharingMember}
      />

      {/* Schedule Modal */}
      <ScheduleModal isOpen={isScheduleOpen} onClose={() => setIsScheduleOpen(false)} />
    </div>
  );
}
