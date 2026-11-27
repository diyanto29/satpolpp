"use client";

/**
 * ============================================================================
 * [SKRIPSI - BAB 3 & 4] KOMPONEN MODAL DETAIL LAPORAN & AUDIT VERIFIKASI SPJ
 * ============================================================================
 * Menampilkan:
 * 1. Atribusi Regu & Petugas Pelapor: Nama personil pengunggah foto dan nama regu piket.
 * 2. Bukti Foto In-App Geotagging: Koordinat lintang-bujur, timestamp autentik, & peta GPS.
 * 3. Aksi Verifikasi Administrator: Mengubah status 'pending' -> 'verified' untuk SPJ.
 * 4. Transisi UI Halus: Mendukung keyframe @keyframes modalPopIn & modalPopOut (globals.css).
 */

import React, { useState } from "react";
import {
  X,
  MapPin,
  Clock,
  User,
  Check,
  ShieldCheck,
  ExternalLink,
  FileText,
} from "lucide-react";
import { ActivityReport } from "@/types/database";
import { verifyActivityReport } from "@/lib/supabase/services";

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  report?: ActivityReport | null;
  onVerify?: (id: number) => void;
}

const defaultReport: ActivityReport = {
  id: 1,
  attendance_id: 1,
  category: "penertiban_pkl",
  location_name: "Pasar Baru Indramayu (Jl. Sudirman)",
  reported_person: "Bpk. Anwar (Pedagang Es Buah)",
  reported_person_contact: "081298765432",
  description: "Ditemukan gerobak pedagang es buah berjualan di atas trotoar pejalan kaki.",
  action_taken: "Diberikan teguran lisan secara humanis dan dibantu pemindahan gerobak ke sentra kuliner.",
  latitude: -6.3417,
  longitude: 108.3298,
  photo_path: "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=800&q=80",
  status: "verified",
  admin_notes: "Disetujui untuk lampiran Berita Acara SPJ.",
  created_at: new Date().toISOString(),
  attendance: {
    id: 1,
    user_id: 2,
    schedule_id: 1,
    check_in_time: new Date().toISOString(),
    check_out_time: null,
    check_in_lat: -6.3417,
    check_in_lng: 108.3298,
    status: "active",
    user: {
      id: 2,
      auth_id: null,
      team_id: 2,
      nip: "198804152010011002",
      name: "Bripda Hendra Gunawan",
      phone: "081234567891",
      role: "anggota",
      position_title: "Anggota Patroli",
      is_active: true,
    },
    schedule: {
      id: 1,
      schedule_date: "2026-11-14",
      team_id: 2,
      shift_id: 1,
      post_location_id: 1,
      notes: "Patroli Wilayah Perkotaan",
      team: { id: 2, name: "Regu 2", description: "Regu Operasional 2", created_at: "" },
      shift: { id: 1, name: "Shift Pagi", start_time: "08:00", end_time: "20:00" },
      post_location: { id: 1, name: "Pos Pendopo Indramayu", latitude: -6.3265, longitude: 108.3221, radius_meters: 150 },
    },
  },
};

export default function ReportModal({
  isOpen,
  onClose,
  report,
  onVerify,
}: ReportModalProps) {
  const reportData = report || defaultReport;
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifiedSuccess, setVerifiedSuccess] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      onClose();
    }, 200);
  };

  if (!isOpen) return null;

  const handleVerify = async () => {
    setIsVerifying(true);
    await verifyActivityReport(reportData.id);
    setIsVerifying(false);
    setVerifiedSuccess(true);
    if (onVerify) onVerify(reportData.id);

    setTimeout(() => {
      setVerifiedSuccess(false);
      handleClose();
    }, 1200);
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto bg-slate-900/60 backdrop-blur-xs transition-opacity ${
        isClosing ? "animate-backdrop-out" : "animate-fade-in"
      }`}
    >
      <div
        className={`bg-white rounded-3xl max-w-3xl w-full max-h-[min(94vh,850px)] flex flex-col my-auto shadow-2xl border border-slate-100 relative overflow-hidden ${
          isClosing ? "animate-modal-out" : "animate-modal-pop"
        }`}
      >
        {/* Header (Fixed Top) */}
        <div className="bg-[#0F172A] px-7 py-5 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#FACC15] flex items-center justify-center text-slate-950 font-black shadow-sm">
              <FileText className="w-6 h-6 text-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-950 bg-[#FACC15] px-2.5 py-0.5 rounded-full">
                  {reportData.category.replace("_", " ").toUpperCase()}
                </span>
                <span className="text-[10px] font-mono font-bold text-slate-300 bg-slate-800 px-2 py-0.5 rounded-full">
                  #LAP-{reportData.id}
                </span>
              </div>
              <h3 className="text-base font-extrabold text-white mt-1">
                {reportData.location_name || "Laporan Penindakan Lapangan"}
              </h3>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body Content (Scrollable Body) */}
        <div className="p-6 sm:p-7 space-y-5 overflow-y-auto flex-1 min-h-0 scrollbar-thin">
          {/* Regu & Pelapor Card Attribution */}
          <div className="p-3.5 bg-gradient-to-r from-amber-50/80 to-amber-100/40 border border-amber-200/80 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#FACC15] text-[#0F172A] font-black text-sm flex items-center justify-center shadow-xs shrink-0">
                👥
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-slate-900">
                    {reportData.attendance?.schedule?.team?.name || "Regu 2 Operasional"}
                  </span>
                  <span className="text-[10px] bg-white font-bold text-slate-600 px-2 py-0.5 rounded-full border border-amber-200">
                    {reportData.attendance?.schedule?.shift?.name || "Shift Pagi"}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  Petugas Pelapor:{" "}
                  <b className="text-slate-900">
                    {reportData.attendance?.user?.name || "Bripda Hendra Gunawan"}
                  </b>{" "}
                  ({reportData.attendance?.user?.position_title || "Anggota Patroli"})
                </p>
              </div>
            </div>
            <div className="text-[11px] font-mono text-amber-900 bg-white/80 px-3 py-1.5 rounded-xl border border-amber-200/60 shrink-0 self-start sm:self-auto">
              ID Penugasan: #{reportData.attendance?.schedule_id || 1}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Foto Bukti Kejadian dengan Geotag Watermark */}
            <div className="space-y-2">
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-950 shadow-inner group">
                <img
                  src={reportData.photo_path}
                  alt="Bukti Kejadian Lapangan"
                  className="w-full h-72 object-cover opacity-95 group-hover:scale-105 transition-transform duration-500"
                />
                {/* In-App Watermark Stamp Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-transparent to-transparent flex flex-col justify-end p-4">
                  <div className="text-xs text-[#FACC15] font-mono font-black flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#FACC15]" />
                    {reportData.latitude.toFixed(6)}, {reportData.longitude.toFixed(6)}
                  </div>
                  <div className="text-[11px] text-white/90 font-mono flex items-center gap-2 mt-1">
                    <span>🕒 {new Date(reportData.created_at).toLocaleString("id-ID")} WIB</span>
                    <span>•</span>
                    <span className="text-emerald-400 font-bold">GPS Terotentikasi</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between px-1">
                <span className="text-[11px] text-slate-400">Kamera In-App Android Satpol PP</span>
                <a
                  href={`https://www.google.com/maps?q=${reportData.latitude},${reportData.longitude}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[11px] text-blue-600 hover:underline font-bold flex items-center gap-1"
                >
                  <span>Lihat di Maps</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            {/* Detail Laporan & Verifikasi SPJ */}
            <div className="space-y-3.5 flex flex-col justify-between">
              <div className="space-y-3 text-xs">
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex justify-between items-center">
                  <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                    <User className="w-4 h-4 text-slate-400" /> Terlapor / Narsum:
                  </span>
                  <span className="font-extrabold text-slate-900">
                    {reportData.reported_person || "Masyarakat / Pengunjung"}
                  </span>
                </div>

                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex justify-between items-center">
                  <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-slate-400" /> Tindakan Petugas:
                  </span>
                  <span className="font-extrabold text-emerald-700 bg-emerald-100/70 px-2.5 py-0.5 rounded-full">
                    {reportData.action_taken || "Himbauan Humanis & Relokasi"}
                  </span>
                </div>

                <div>
                  <span className="text-slate-700 block mb-1.5 font-bold text-xs">
                    Kronologi & Uraian Kegiatan:
                  </span>
                  <div className="text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-2xl border border-slate-200/70 text-xs">
                    {reportData.description}
                  </div>
                </div>

                {reportData.admin_notes && (
                  <div>
                    <span className="text-slate-700 block mb-1 font-bold text-xs">
                      Catatan Administrator SPJ:
                    </span>
                    <div className="text-amber-900 bg-amber-50/80 p-3 rounded-2xl border border-amber-200 text-[11px]">
                      {reportData.admin_notes}
                    </div>
                  </div>
                )}
              </div>

              <div className="p-3 bg-blue-50 border border-blue-100 rounded-2xl text-[11px] text-blue-900 leading-relaxed">
                📋 <b>Lampiran SPJ:</b> Laporan ini mewakili giat patroli <b>{reportData.attendance?.schedule?.team?.name || "Regu"}</b> yang otomatis dilampirkan dalam Berita Acara dan dapat diunduh format PDF.
              </div>
            </div>
          </div>
        </div>

        {/* Verification Action (Sticky Bottom) */}
        <div className="p-4 px-7 border-t border-slate-100 shrink-0 sticky bottom-0 bg-white/95 backdrop-blur-xs flex items-center justify-end gap-3">
          <button
            onClick={handleClose}
            className="px-5 py-2.5 rounded-2xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-all cursor-pointer"
          >
            Tutup
          </button>

          {verifiedSuccess || reportData.status === "verified" ? (
            <div className="bg-emerald-50 text-emerald-700 font-extrabold text-xs px-6 py-2.5 rounded-2xl flex items-center gap-2 border border-emerald-200">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Terverifikasi untuk SPJ Dinas</span>
            </div>
          ) : (
            <button
              onClick={handleVerify}
              disabled={isVerifying}
              className="bg-[#0F172A] hover:bg-slate-800 text-[#FACC15] font-black text-xs px-6 py-2.5 rounded-2xl flex items-center gap-2 shadow-sm transition-all cursor-pointer disabled:opacity-50"
            >
              <Check className="w-4 h-4 stroke-[2.5]" />
              <span>{isVerifying ? "Menyimpan..." : "Verifikasi Laporan SPJ"}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
