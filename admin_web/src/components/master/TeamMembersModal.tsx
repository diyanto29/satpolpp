"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  Users,
  ChevronRight,
  UserPlus,
  Shield,
  Award,
  Phone,
  Mail,
  UserCheck,
  Crown,
  Search,
  Check,
  AlertCircle,
  Copy,
  Send,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  ArrowLeft,
  ExternalLink,
  MessageSquare,
  Sparkles,
} from "lucide-react";
import {
  TeamItem,
  updateUser,
  generateGoogleInviteLink,
} from "@/lib/supabase/services";
import SearchableSelect, { SelectOption } from "@/components/ui/SearchableSelect";

interface TeamMembersModalProps {
  isOpen: boolean;
  onClose: () => void;
  team: TeamItem | null;
  members: any[];
  allUsers: any[];
  onSelectMember?: (user: any) => void;
  onRefreshData?: () => void;
}

const avatarColors = [
  "bg-emerald-100 text-emerald-800 border-emerald-300",
  "bg-purple-100 text-purple-800 border-purple-300",
  "bg-blue-100 text-blue-800 border-blue-300",
  "bg-amber-100 text-amber-900 border-amber-300",
  "bg-rose-100 text-rose-800 border-rose-300",
  "bg-indigo-100 text-indigo-800 border-indigo-300",
];

export default function TeamMembersModal({
  isOpen,
  onClose,
  team,
  members,
  allUsers,
  onSelectMember,
  onRefreshData,
}: TeamMembersModalProps) {
  // State manajemen seleksi anggota untuk slide-in panel detail
  const [selectedMember, setSelectedMember] = useState<any | null>(null);

  // State transisi animasi buka/tutup modal
  const [isClosing, setIsClosing] = useState(false);

  // State form penugasan anggota baru
  const [showAssignForm, setShowAssignForm] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<number | string>(0);
  const [assignLoading, setAssignLoading] = useState(false);

  // State pencarian & feedback copy
  const [searchMemberQuery, setSearchMemberQuery] = useState("");
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedNip, setCopiedNip] = useState(false);
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Sinkronisasi: jika modal ditutup atau team berubah, reset selectedMember
  useEffect(() => {
    if (!isOpen) {
      setSelectedMember(null);
      setShowAssignForm(false);
      setSearchMemberQuery("");
      setMsg(null);
      setIsClosing(false);
    }
  }, [isOpen]);

  // Update selectedMember jika data anggota diupdate dari luar
  useEffect(() => {
    if (selectedMember) {
      const refreshed = members.find((m) => m.id === selectedMember.id);
      if (refreshed) {
        setSelectedMember(refreshed);
      }
    }
  }, [members]);

  if (!isOpen || !team) return null;

  // Tutup dengan animasi fade out
  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      setSelectedMember(null);
      onClose();
    }, 200);
  };

  // Temukan Danru
  const danru = members.find(
    (u) =>
      u.position_title?.toLowerCase().includes("danru") ||
      u.name?.toLowerCase().includes("danru")
  );

  // Filter anggota berdasarkan input pencarian dalam modal
  const filteredMembers = members.filter((u) => {
    const q = searchMemberQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      u.name.toLowerCase().includes(q) ||
      (u.nip && u.nip.toLowerCase().includes(q)) ||
      (u.email && u.email.toLowerCase().includes(q))
    );
  });

  // Opsi personil yang belum ada di regu ini untuk ditugaskan
  const availableUsersToAssign = allUsers.filter((u) => u.team_id !== team.id);
  const assignOptions: SelectOption[] = [
    {
      value: 0,
      label: "— Pilih Personil yang Akan Ditugaskan —",
      description: "Pilih dari daftar anggota aktif dinas",
    },
    ...availableUsersToAssign.map((u) => ({
      value: u.id,
      label: u.name,
      description: `NIP: ${u.nip || "-"} • ${u.team_id ? `Saat ini: Regu ${u.team_id}` : "Belum Ada Regu"}`,
      badge: u.position_title || "Anggota",
    })),
  ];

  const handleAssignMember = async () => {
    if (!selectedUserId || Number(selectedUserId) === 0) return;

    setAssignLoading(true);
    setMsg(null);
    try {
      const res = await updateUser(Number(selectedUserId), {
        team_id: team.id,
      });

      if (res.error) {
        setMsg({ type: "error", text: "Gagal menugaskan personil ke regu." });
      } else {
        setMsg({ type: "success", text: "Personil berhasil ditambahkan ke regu ini!" });
        setSelectedUserId(0);
        setShowAssignForm(false);
        if (onRefreshData) onRefreshData();
      }
    } catch (err: any) {
      setMsg({ type: "error", text: err?.message || "Terjadi kesalahan." });
    } finally {
      setAssignLoading(false);
    }
  };

  const handleSelectMember = (member: any) => {
    // Jika mengklik yang sudah dipilih, kita pertahankan atau biarkan fokus berganti
    setSelectedMember(member);
    if (onSelectMember) {
      onSelectMember(member);
    }
  };

  const handleCopyNip = (nipText: string) => {
    if (nipText) {
      navigator.clipboard.writeText(nipText);
      setCopiedNip(true);
      setTimeout(() => setCopiedNip(false), 2000);
    }
  };

  const handleCopyInviteLink = (email: string, name: string) => {
    if (email) {
      const inviteData = generateGoogleInviteLink(email, name);
      navigator.clipboard.writeText(inviteData.loginUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  // Helper formatting WhatsApp
  const getWaLink = (user: any) => {
    if (!user || !user.phone) return null;
    const cleanPhone = (user.phone || "").replace(/\D/g, "");
    const formattedPhone = cleanPhone.startsWith("0")
      ? `62${cleanPhone.slice(1)}`
      : cleanPhone.startsWith("62")
      ? cleanPhone
      : `62${cleanPhone}`;
    return `https://wa.me/${formattedPhone}?text=${encodeURIComponent(
      `Halo ${user.name}, ini pemberitahuan kedinasan dari Satpol PP Kabupaten Indramayu terkait penugasan di ${team.name}.`
    )}`;
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto bg-slate-900/60 backdrop-blur-xs transition-opacity duration-200 ${
        isClosing ? "animate-backdrop-out" : "animate-backdrop-in"
      }`}
      onClick={(e) => {
        // Klik di backdrop menutup modal
        if (e.target === e.currentTarget) {
          handleClose();
        }
      }}
    >
      <div
        className={`bg-white rounded-3xl shadow-2xl transition-all duration-300 ease-out flex flex-col my-auto border border-slate-100 relative overflow-hidden ${
          selectedMember ? "max-w-5xl w-full" : "max-w-xl w-full"
        } max-h-[min(94vh,850px)] ${
          isClosing ? "animate-modal-out" : "animate-modal-pop"
        }`}
      >
        {/* =========================================================================
            TOP MODAL HEADER (SHIPORA SLATE & GOLD)
        ========================================================================== */}
        <div className="bg-[#0F172A] px-6 sm:px-7 py-4.5 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#FACC15] flex items-center justify-center text-slate-950 font-black shadow-sm shrink-0">
              <Users className="w-6 h-6 text-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-extrabold text-white">
                  Daftar Personil {team.name}
                </h2>
                <span className="text-[10px] bg-[#FACC15] text-slate-950 font-black px-2.5 py-0.5 rounded-full">
                  {members.length} Anggota
                </span>
                {selectedMember && (
                  <span className="hidden sm:inline-flex text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full border border-slate-700">
                    Mode Split: Profil Aktif
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                {selectedMember
                  ? `Menampilkan detail lengkap untuk ${selectedMember.name}`
                  : "Klik pada salah satu nama anggota untuk melihat profil lengkap dinas"}
              </p>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-all cursor-pointer"
            title="Tutup Modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* =========================================================================
            MODAL BODY CONTENT
            Ketika `selectedMember` dipilih: layout otomatis berubah jadi 2 kolom
            (Kiri: Roster List, Kanan: Slide-in Detail Panel Profile)
        ========================================================================== */}
        <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden">
          {/* =====================================================================
              KOLOM KIRI: DAFTAR ANGGOTA REGU (ROSTER)
          ====================================================================== */}
          <div
            className={`flex flex-col min-h-0 overflow-y-auto p-5 space-y-4 scrollbar-thin transition-all duration-300 ${
              selectedMember
                ? "w-full md:w-5/12 border-b md:border-b-0 md:border-r border-slate-200/80 bg-slate-50/50"
                : "w-full"
            }`}
          >
            {msg && (
              <div
                className={`p-3 rounded-2xl text-xs font-semibold flex items-center gap-2 animate-fade-in ${
                  msg.type === "success"
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-rose-50 text-rose-700 border border-rose-200"
                }`}
              >
                {msg.type === "success" ? (
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                )}
                <span>{msg.text}</span>
              </div>
            )}

            {/* 1. KARTU KHUSUS KOMANDAN REGU (DANRU) */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <span>👑</span> Komandan Regu (Danru) Penanggung Jawab
              </span>

              {danru ? (
                <div
                  onClick={() => handleSelectMember(danru)}
                  className={`p-3.5 rounded-2xl flex items-center justify-between gap-3 transition-all cursor-pointer group ${
                    selectedMember?.id === danru.id
                      ? "bg-amber-100/90 border-2 border-[#FACC15] ring-2 ring-[#FACC15]/40 shadow-sm"
                      : "bg-gradient-to-r from-amber-50 to-amber-100/40 border border-[#FACC15]/70 hover:border-[#FACC15] hover:shadow-xs"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative shrink-0">
                      <div className="w-11 h-11 rounded-xl bg-[#0F172A] text-[#FACC15] border-2 border-[#FACC15] flex items-center justify-center font-black text-xs shadow-xs">
                        {danru.name
                          ? danru.name
                              .split(" ")
                              .map((n: string) => n[0])
                              .slice(0, 2)
                              .join("")
                              .toUpperCase()
                          : "DR"}
                      </div>
                      <span className="text-xs absolute -top-1.5 -right-1">👑</span>
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h4 className="font-black text-slate-900 text-xs truncate">
                          {danru.name}
                        </h4>
                        <span className="text-[9px] bg-[#0F172A] text-[#FACC15] font-black px-1.5 py-0.2 rounded-full">
                          Danru
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-500 block truncate">
                        NIP: {danru.nip || "-"}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 text-[11px] font-bold shrink-0">
                    {selectedMember?.id === danru.id ? (
                      <span className="text-amber-900 bg-[#FACC15] px-2 py-0.5 rounded-lg flex items-center gap-1 font-black">
                        Aktif <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                    ) : (
                      <span className="text-amber-800 bg-white/80 group-hover:bg-[#FACC15] group-hover:text-slate-950 px-2 py-0.5 rounded-lg border border-amber-200 transition-all flex items-center gap-1">
                        Profil <ChevronRight className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                </div>
              ) : (
                <div className="p-3 bg-slate-50 border border-slate-200 border-dashed rounded-2xl text-center">
                  <span className="text-xs font-bold text-slate-600 block">
                    Belum Ada Komandan Regu (Danru)
                  </span>
                  <p className="text-[10px] text-slate-400">
                    Tetapkan Danru melalui menu Edit Regu
                  </p>
                </div>
              )}
            </div>

            {/* 2. DAFTAR ANGGOTA REGU */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-blue-600" />
                  Semua Anggota ({members.length})
                </span>

                {/* Toggle Form Tambah Anggota */}
                <button
                  type="button"
                  onClick={() => setShowAssignForm(!showAssignForm)}
                  className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>{showAssignForm ? "Tutup" : "+ Tugaskan"}</span>
                </button>
              </div>

              {/* Form Cepat Penugasan Anggota ke Regu */}
              {showAssignForm && (
                <div className="p-3.5 bg-blue-50/80 border border-blue-200 rounded-2xl space-y-2.5 animate-card-slide">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-blue-900">
                      Tugaskan Personil ke {team.name}:
                    </span>
                    <span className="text-[10px] text-blue-600 font-bold">
                      {availableUsersToAssign.length} Personil
                    </span>
                  </div>

                  <SearchableSelect
                    placeholder="Pilih personil..."
                    searchPlaceholder="Cari nama atau NIP..."
                    value={selectedUserId}
                    onChange={(val) => setSelectedUserId(val)}
                    options={assignOptions}
                  />

                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setShowAssignForm(false);
                        setSelectedUserId(0);
                      }}
                      className="px-2.5 py-1 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-all cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      disabled={!selectedUserId || Number(selectedUserId) === 0 || assignLoading}
                      onClick={handleAssignMember}
                      className="bg-[#0F172A] hover:bg-slate-800 text-[#FACC15] font-black text-xs px-3.5 py-1.5 rounded-xl transition-all cursor-pointer disabled:opacity-50 flex items-center gap-1"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>{assignLoading ? "Menyimpan..." : "Tambahkan"}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Kolom Pencarian Anggota Dalam Regu */}
              {members.length > 3 && (
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Cari personil di regu ini..."
                    value={searchMemberQuery}
                    onChange={(e) => setSearchMemberQuery(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl pl-8 pr-3 py-1.5 text-xs font-medium focus:outline-none focus:border-amber-400 transition-all"
                  />
                </div>
              )}

              {/* List Item Anggota Roster */}
              <div className="divide-y divide-slate-100 border border-slate-200/80 rounded-2xl overflow-hidden bg-white shadow-xs">
                {filteredMembers.length > 0 ? (
                  filteredMembers.map((member, idx) => {
                    const isUserDanru = member.id === danru?.id;
                    const isSelected = selectedMember?.id === member.id;
                    const colorClass = avatarColors[(member.id || idx) % avatarColors.length];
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
                        onClick={() => handleSelectMember(member)}
                        className={`p-3 px-3.5 transition-all flex items-center justify-between gap-2.5 cursor-pointer group ${
                          isSelected
                            ? "bg-amber-100/80 border-l-4 border-[#FACC15] ring-1 ring-amber-300"
                            : "hover:bg-amber-50/50"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {/* Avatar Bulat */}
                          <div className="relative shrink-0">
                            <div
                              className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-xs border ${colorClass}`}
                            >
                              {initials}
                            </div>
                            {isUserDanru && (
                              <span className="text-[10px] absolute -top-1.5 -right-1">👑</span>
                            )}
                            <span
                              className={`w-2 h-2 rounded-full ring-2 ring-white absolute -bottom-0.5 -right-0.5 ${
                                member.invite_status === "active"
                                  ? "bg-emerald-500 animate-pulse"
                                  : "bg-amber-400"
                              }`}
                            />
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span
                                className={`text-xs truncate ${
                                  isSelected
                                    ? "font-black text-amber-950"
                                    : "font-bold text-slate-900 group-hover:text-amber-950"
                                }`}
                              >
                                {member.name}
                              </span>
                              {isUserDanru && (
                                <span className="text-[8px] bg-[#FACC15] text-slate-950 font-black px-1 py-0.1 rounded-full">
                                  Danru
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-mono mt-0.5">
                              <span>NIP: {member.nip || "-"}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span
                            className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                              member.invite_status === "active"
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {member.invite_status === "active" ? "Aktif" : "Invited"}
                          </span>
                          <ChevronRight
                            className={`w-4 h-4 transition-transform ${
                              isSelected
                                ? "text-slate-950 translate-x-0.5"
                                : "text-slate-300 group-hover:text-slate-700 group-hover:translate-x-0.5"
                            }`}
                          />
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="p-6 text-center text-slate-400 text-xs">
                    Tidak ada personil yang sesuai pencarian.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* =====================================================================
              KOLOM KANAN: SLIDE-IN DETAIL PANEL PROFIL PERSONIL
              Muncul dari dalam menyamping keluar (Slide-in-right)
          ====================================================================== */}
          {selectedMember && (
            <div className="w-full md:w-7/12 flex flex-col min-h-0 bg-white animate-slide-in-right overflow-y-auto scrollbar-thin">
              {/* Header Panel Profil */}
              <div className="p-4 px-6 bg-slate-50 border-b border-slate-100 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-amber-400/20 text-amber-800 flex items-center justify-center font-bold text-xs">
                    <Award className="w-4 h-4 text-amber-700" />
                  </div>
                  <div>
                    <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                      Detail Profil Personil Dinas
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      Identitas kedinasan, akun Google Auth & riwayat penugasan
                    </p>
                  </div>
                </div>

                {/* Tombol Collapse / Tutup Panel Profil agar modal mengecil kembali */}
                <button
                  type="button"
                  onClick={() => setSelectedMember(null)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-200/70 border border-slate-200 text-slate-600 hover:text-slate-900 text-xs font-bold transition-all cursor-pointer shadow-2xs"
                  title="Sembunyikan Panel Detail (Kecilkan Modal)"
                >
                  <X className="w-3.5 h-3.5 text-slate-500" />
                  <span>Tutup Profil</span>
                </button>
              </div>

              {/* Isi Detail Profil Personil (Shipora Fleet / Personnel Card Style) */}
              <div className="p-6 space-y-5 flex-1">
                {/* 1. Header Card Personil */}
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 p-4.5 bg-gradient-to-br from-slate-50 via-white to-amber-50/30 border border-slate-200/80 rounded-3xl shadow-xs">
                  {/* Avatar Besar */}
                  <div className="relative shrink-0">
                    <div
                      className={`w-20 h-20 rounded-2xl flex items-center justify-center font-black text-2xl border-2 shadow-sm ${
                        avatarColors[(selectedMember.id || 0) % avatarColors.length]
                      }`}
                    >
                      {selectedMember.name
                        ? selectedMember.name
                            .split(" ")
                            .map((n: string) => n[0])
                            .slice(0, 2)
                            .join("")
                            .toUpperCase()
                        : "ST"}
                    </div>
                    <span
                      className={`w-4 h-4 rounded-full ring-2 ring-white absolute -bottom-1 -right-1 ${
                        selectedMember.invite_status === "active"
                          ? "bg-emerald-500 animate-pulse"
                          : "bg-amber-400"
                      }`}
                      title={
                        selectedMember.invite_status === "active"
                          ? "Akun Aktif Berdinas"
                          : "Menunggu Aktivasi"
                      }
                    />
                  </div>

                  <div className="flex-1 text-center sm:text-left space-y-1.5 min-w-0">
                    <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                      <h4 className="text-base font-black text-slate-900">
                        {selectedMember.name}
                      </h4>
                      {selectedMember.id === danru?.id && (
                        <span className="text-[10px] bg-[#0F172A] text-[#FACC15] font-black px-2 py-0.5 rounded-full flex items-center gap-1 shadow-2xs">
                          👑 Danru
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                      <span className="text-xs font-mono font-bold text-slate-600 bg-white px-2.5 py-1 rounded-xl border border-slate-200/80 flex items-center gap-1.5">
                        <span>NIP: {selectedMember.nip || "-"}</span>
                        {selectedMember.nip && (
                          <button
                            type="button"
                            onClick={() => handleCopyNip(selectedMember.nip)}
                            className="text-slate-400 hover:text-slate-700 cursor-pointer"
                            title="Salin NIP"
                          >
                            {copiedNip ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        )}
                      </span>

                      <span
                        className={`text-[10px] font-black px-2.5 py-1 rounded-xl border flex items-center gap-1 ${
                          selectedMember.invite_status === "active"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-amber-50 text-amber-700 border-amber-200"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            selectedMember.invite_status === "active"
                              ? "bg-emerald-500"
                              : "bg-amber-400"
                          }`}
                        />
                        {selectedMember.invite_status === "active"
                          ? "Akun Aktif Berdinas"
                          : "Menunggu Aktivasi"}
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 font-medium">
                      Jabatan:{" "}
                      <b className="text-slate-800">
                        {selectedMember.position_title || "Anggota Satpol PP"}
                      </b>
                    </p>
                  </div>
                </div>

                {/* 2. Direct Action Buttons: WhatsApp & Google Invite Link */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {selectedMember.phone ? (
                    <a
                      href={getWaLink(selectedMember) || "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 p-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl text-xs font-black shadow-xs transition-all cursor-pointer group"
                    >
                      <MessageSquare className="w-4 h-4 group-hover:scale-110 transition-transform" />
                      <span>Kirim WhatsApp Kedinasan</span>
                      <ExternalLink className="w-3 h-3 text-emerald-200" />
                    </a>
                  ) : (
                    <div className="p-3 bg-slate-100 text-slate-400 rounded-2xl text-xs font-medium text-center flex items-center justify-center gap-1.5">
                      <Phone className="w-3.5 h-3.5" />
                      <span>No. WhatsApp belum diisi</span>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      handleCopyInviteLink(selectedMember.email, selectedMember.name)
                    }
                    className="flex items-center justify-center gap-2 p-3 bg-slate-900 hover:bg-slate-800 text-[#FACC15] rounded-2xl text-xs font-black shadow-xs transition-all cursor-pointer"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-400" />
                        <span className="text-emerald-300">Link Google Tersalin!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Salin Link Undangan Google</span>
                      </>
                    )}
                  </button>
                </div>

                {/* 3. Grid Informasi Penugasan (Shipora Specifications Style) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {/* Box Penugasan Regu */}
                  <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-blue-600" />
                      Penugasan Regu
                    </span>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500">Regu Operasional:</span>
                        <span className="font-extrabold text-slate-900">{team.name}</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500">Peran dalam Regu:</span>
                        <span className="font-bold text-slate-800">
                          {selectedMember.id === danru?.id
                            ? "👑 Komandan Regu (Danru)"
                            : "Anggota Regu"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500">Danru Pembina:</span>
                        <span className="font-medium text-slate-700">
                          {danru ? danru.name : "Belum ditentukan"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Box Hak Akses & Google Auth */}
                  <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Shield className="w-3.5 h-3.5 text-emerald-600" />
                      Akses Aplikasi Satpol PP
                    </span>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500">Akun Google:</span>
                        <span className="font-medium text-slate-800 truncate max-w-[140px]">
                          {selectedMember.email || "-"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500">Platform:</span>
                        <span className="font-bold text-slate-800">
                          {selectedMember.role === "admin"
                            ? "Web Administrator"
                            : "Aplikasi Android Mobile"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500">Pelacakan GPS:</span>
                        <span className="font-semibold text-emerald-700">
                          Aktif saat jam dinas
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 4. Bar Info Kontak Tambahan */}
                <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-amber-600" />
                    Kontak & Komunikasi Dinas
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Nomor WhatsApp / HP</span>
                      <span className="font-bold text-slate-800">
                        {selectedMember.phone || "Belum tercantum"}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Email Google Dinas</span>
                      <span className="font-bold text-slate-800 truncate block">
                        {selectedMember.email || "-"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* =========================================================================
            MODAL FOOTER
        ========================================================================== */}
        <div className="p-4 px-6 sm:px-7 border-t border-slate-100 shrink-0 sticky bottom-0 bg-white/95 backdrop-blur-xs flex items-center justify-between">
          <span className="text-xs text-slate-400 font-medium">
            Total Personil Regu: <b>{members.length} Anggota</b>
          </span>
          <div className="flex items-center gap-2">
            {selectedMember && (
              <button
                type="button"
                onClick={() => setSelectedMember(null)}
                className="px-4 py-2 rounded-2xl border border-slate-200 text-slate-600 hover:bg-slate-100 font-bold text-xs transition-all cursor-pointer"
              >
                Tutup Profil
              </button>
            )}
            <button
              type="button"
              onClick={handleClose}
              className="bg-[#0F172A] hover:bg-slate-800 text-[#FACC15] font-black text-xs px-6 py-2.5 rounded-2xl shadow-sm transition-all cursor-pointer"
            >
              Selesai
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
