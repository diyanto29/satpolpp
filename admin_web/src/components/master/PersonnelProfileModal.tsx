"use client";

import React, { useState } from "react";
import {
  X,
  ArrowLeft,
  Mail,
  Phone,
  Shield,
  Award,
  Users,
  Copy,
  Check,
  Send,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { generateGoogleInviteLink } from "@/lib/supabase/services";

interface PersonnelProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBack?: () => void;
  user: any | null;
  onEdit?: (user: any) => void;
}

const avatarColors = [
  "bg-emerald-100 text-emerald-800 border-emerald-300",
  "bg-purple-100 text-purple-800 border-purple-300",
  "bg-blue-100 text-blue-800 border-blue-300",
  "bg-amber-100 text-amber-900 border-amber-300",
  "bg-rose-100 text-rose-800 border-rose-300",
  "bg-indigo-100 text-indigo-800 border-indigo-300",
];

export default function PersonnelProfileModal({
  isOpen,
  onClose,
  onBack,
  user,
  onEdit,
}: PersonnelProfileModalProps) {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedNip, setCopiedNip] = useState(false);

  if (!isOpen || !user) return null;

  const colorClass = avatarColors[(user.id || 0) % avatarColors.length];
  const initials = user.name
    ? user.name
        .split(" ")
        .map((n: string) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "ST";

  const isDanru =
    user.position_title?.toLowerCase().includes("danru") ||
    user.name?.toLowerCase().includes("danru");

  const cleanPhone = (user.phone || "").replace(/\D/g, "");
  const formattedPhone = cleanPhone.startsWith("0")
    ? `62${cleanPhone.slice(1)}`
    : cleanPhone.startsWith("62")
    ? cleanPhone
    : `62${cleanPhone}`;

  const waLink = user.phone
    ? `https://wa.me/${formattedPhone}?text=${encodeURIComponent(
        `Halo ${user.name}, ini pemberitahuan kedinasan dari Satpol PP Kabupaten Indramayu.`
      )}`
    : null;

  const handleCopyNip = () => {
    if (user.nip) {
      navigator.clipboard.writeText(user.nip);
      setCopiedNip(true);
      setTimeout(() => setCopiedNip(false), 2000);
    }
  };

  const handleCopyInviteLink = () => {
    if (user.email) {
      const inviteData = generateGoogleInviteLink(user.email, user.name);
      navigator.clipboard.writeText(inviteData.loginUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-5 overflow-y-auto bg-slate-950/70 backdrop-blur-xs animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full max-h-[min(94vh,750px)] flex flex-col my-auto border border-slate-100 animate-scale-up relative overflow-hidden">
        {/* Header */}
        <div className="bg-[#0F172A] px-6 py-4.5 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-all cursor-pointer mr-1"
                title="Kembali ke Daftar Regu"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div>
              <h2 className="text-sm font-extrabold text-white flex items-center gap-2">
                Profil Personil Dinas
                {isDanru && (
                  <span className="text-[10px] bg-[#FACC15] text-slate-950 font-black px-2 py-0.5 rounded-full flex items-center gap-1">
                    👑 Danru
                  </span>
                )}
              </h2>
              <p className="text-[11px] text-slate-400">
                Data identitas, akun Google Auth & penugasan regu
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5 overflow-y-auto flex-1 min-h-0 scrollbar-thin">
          {/* Avatar & Identitas Inti */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 p-4 bg-slate-50 border border-slate-100 rounded-3xl">
            <div className="relative shrink-0">
              <div
                className={`w-20 h-20 rounded-2xl flex items-center justify-center font-black text-2xl border-2 shadow-sm ${colorClass}`}
              >
                {initials}
              </div>
              <span
                className={`w-4 h-4 rounded-full ring-2 ring-white absolute -bottom-1 -right-1 ${
                  user.invite_status === "active"
                    ? "bg-emerald-500 animate-pulse"
                    : "bg-amber-400"
                }`}
                title={user.invite_status === "active" ? "Akun Aktif" : "Menunggu Aktivasi"}
              />
            </div>

            <div className="flex-1 text-center sm:text-left space-y-1 min-w-0">
              <h3 className="text-base font-black text-slate-900 leading-snug">
                {user.name}
              </h3>
              <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                <span className="text-xs font-mono font-bold text-slate-500 bg-white px-2.5 py-0.5 rounded-lg border border-slate-200">
                  NIP: {user.nip || "-"}
                </span>
                <button
                  type="button"
                  onClick={handleCopyNip}
                  className="text-[10px] text-slate-400 hover:text-slate-700 flex items-center gap-1 font-bold cursor-pointer"
                  title="Salin NIP"
                >
                  {copiedNip ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedNip ? "Tersalin" : "Salin"}</span>
                </button>
              </div>

              <div className="pt-1 flex items-center justify-center sm:justify-start gap-1.5 flex-wrap">
                <span className="text-[10px] font-extrabold bg-[#0F172A] text-[#FACC15] px-2.5 py-0.5 rounded-full">
                  {user.position_title || "Anggota Patroli"}
                </span>
                <span className="text-[10px] font-extrabold bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded-full">
                  Regu {user.team_id ? `${user.team_id}` : "-"}
                </span>
                <span
                  className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${
                    user.invite_status === "active"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-amber-50 text-amber-800 border-amber-200"
                  }`}
                >
                  {user.invite_status === "active" ? "Otorisasi Aktif" : "Menunggu Login"}
                </span>
              </div>
            </div>
          </div>

          {/* Grid Informasi Detail */}
          <div className="space-y-3 text-xs">
            {/* Akun Google */}
            <div className="p-3 bg-white border border-slate-200 rounded-2xl flex items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-900 flex items-center justify-center font-black shrink-0">
                  G
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] text-slate-400 font-bold block">Akun Google (Gmail)</span>
                  <span className="font-mono font-bold text-slate-800 block truncate">
                    {user.email || "Belum didaftarkan"}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyInviteLink}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold px-2.5 py-1.5 rounded-xl transition-all flex items-center gap-1 shrink-0 cursor-pointer"
                title="Salin tautan login Google"
              >
                {copiedLink ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                <span>{copiedLink ? "Link Tersalin" : "Salin Link"}</span>
              </button>
            </div>

            {/* Nomor Telepon / WhatsApp */}
            <div className="p-3 bg-white border border-slate-200 rounded-2xl flex items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4 text-emerald-700" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] text-slate-400 font-bold block">Nomor HP / WhatsApp</span>
                  <span className="font-mono font-bold text-slate-800 block">
                    {user.phone || "-"}
                  </span>
                </div>
              </div>
              {waLink && (
                <a
                  href={waLink}
                  target="_blank"
                  rel="noreferrer"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold px-3 py-1.5 rounded-xl transition-all flex items-center gap-1 shrink-0 cursor-pointer shadow-xs"
                >
                  <Send className="w-3 h-3" />
                  <span>Chat WA</span>
                </a>
              )}
            </div>

            {/* Penugasan Regu & Posko */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-0.5">
                <span className="text-[10px] text-slate-400 font-bold flex items-center gap-1">
                  <Users className="w-3 h-3 text-blue-600" /> Regu Operasional
                </span>
                <span className="font-extrabold text-slate-900 block text-xs">
                  {user.team_id ? `Regu ${user.team_id}` : "Belum Ditugaskan"}
                </span>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-0.5">
                <span className="text-[10px] text-slate-400 font-bold flex items-center gap-1">
                  <Building2 className="w-3 h-3 text-amber-600" /> Hak Akses Sistem
                </span>
                <span className="font-extrabold text-slate-900 block text-xs capitalize">
                  {user.role || "Anggota Mobile"}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Notice Card */}
          <div className="p-3 bg-amber-50/80 border border-amber-200/80 rounded-2xl text-[11px] text-amber-900 leading-relaxed">
            💡 <b>Info Dinas:</b> Personil login ke aplikasi Satpol PP menggunakan tombol <b>&quot;Masuk dengan Google&quot;</b>. Tidak ada password manual yang disimpan demi keamanan koordinat dinas.
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 px-6 border-t border-slate-100 shrink-0 sticky bottom-0 bg-white/95 backdrop-blur-xs flex items-center justify-between gap-3">
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              className="text-xs font-bold text-slate-600 hover:text-slate-900 flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali</span>
            </button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2">
            {waLink && (
              <a
                href={waLink}
                target="_blank"
                rel="noreferrer"
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs px-4 py-2.5 rounded-2xl flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className="bg-[#0F172A] hover:bg-slate-800 text-[#FACC15] font-black text-xs px-5 py-2.5 rounded-2xl shadow-sm transition-all cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
