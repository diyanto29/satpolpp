"use client";

/**
 * ============================================================================
 * [SKRIPSI - BAB 3 & 4] KOMPONEN FEED FOTO BUKTI GEOTAG LAPANGAN
 * ============================================================================
 * Menampilkan kartu bukti foto in-app kamera ber-watermark GPS dan waktu,
 * filter kategori penindakan, dan status verifikasi SPJ dinas.
 */

import React, { useState, useMemo } from "react";
import { Camera, MapPin, CheckCircle, Download, Eye, Search, X, FileSpreadsheet } from "lucide-react";
import { ActivityReport } from "@/types/database";
import { exportActivityReportsToExcel } from "@/lib/excel/excelExporter";

interface ReportFeedViewProps {
  reports: ActivityReport[];
  filterCategory: string;
  onFilterChange: (cat: string) => void;
  onOpenReportModal: (report: ActivityReport) => void;
  onGenerateSpj: () => void;
}

export default function ReportFeedView({
  reports,
  filterCategory,
  onFilterChange,
  onOpenReportModal,
  onGenerateSpj,
}: ReportFeedViewProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredReports = useMemo(() => {
    return reports.filter((r) => {
      // Filter kategori
      if (filterCategory !== "all" && r.category !== filterCategory) {
        return false;
      }
      // Filter kata kunci pencarian
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      const matchLoc = r.location_name?.toLowerCase().includes(q) ?? false;
      const matchPerson = r.reported_person?.toLowerCase().includes(q) ?? false;
      const matchDesc = r.description.toLowerCase().includes(q);
      const matchAction = r.action_taken.toLowerCase().includes(q);
      const matchOfficer = r.attendance?.user?.name?.toLowerCase().includes(q) ?? false;
      const matchTeam = r.attendance?.schedule?.team?.name?.toLowerCase().includes(q) ?? false;

      return matchLoc || matchPerson || matchDesc || matchAction || matchOfficer || matchTeam;
    });
  }, [reports, filterCategory, searchQuery]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Search Bar & Filter Header */}
      <div className="bg-white p-4 sm:p-5 rounded-3xl shadow-soft border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari bukti penindakan, tilok, pelanggar, atau petugas..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 hover:bg-slate-100/80 focus:bg-white border border-slate-200/80 rounded-full pl-10 pr-9 py-2 text-xs text-slate-800 placeholder-slate-400 outline-none focus:ring-2 focus:ring-[#FACC15] transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Dual Export Buttons: Excel & PDF */}
        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto shrink-0">
          <button
            onClick={() => exportActivityReportsToExcel(filteredReports)}
            className="bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs px-4 py-2.5 rounded-full shadow-xs flex items-center gap-2 transition-all hover:scale-105 active:scale-95 cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Unduh Excel (.xlsx)</span>
          </button>

          <button
            onClick={onGenerateSpj}
            className="bg-[#FACC15] hover:bg-[#EAB308] text-[#0F172A] font-extrabold text-xs px-5 py-2.5 rounded-full shadow-xs flex items-center gap-2 transition-all hover:scale-105 active:scale-95 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Ekspor Berkas SPJ (PDF)</span>
          </button>
        </div>
      </div>

      {/* Category Filter Pills & Counter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => onFilterChange("all")}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
              filterCategory === "all"
                ? "bg-[#0F172A] text-white shadow-xs"
                : "bg-white text-slate-600 hover:bg-slate-50 border border-slate-100"
            }`}
          >
            Semua Kategori ({reports.length})
          </button>
          <button
            onClick={() => onFilterChange("penertiban_pkl")}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
              filterCategory === "penertiban_pkl"
                ? "bg-[#FACC15] text-[#0F172A] shadow-xs"
                : "bg-white text-slate-600 hover:bg-slate-50 border border-slate-100"
            }`}
          >
            Penertiban PKL
          </button>
          <button
            onClick={() => onFilterChange("trantibum")}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
              filterCategory === "trantibum"
                ? "bg-emerald-600 text-white shadow-xs"
                : "bg-white text-slate-600 hover:bg-slate-50 border border-slate-100"
            }`}
          >
            Trantibum & Taman
          </button>
        </div>

        <span className="text-[11px] font-bold text-slate-400">
          Menampilkan {filteredReports.length} laporan
        </span>
      </div>

      {/* Empty State when search returns no match */}
      {filteredReports.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl shadow-soft border border-slate-100 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto text-lg">
            🔍
          </div>
          <h3 className="text-sm font-extrabold text-slate-800">
            Tidak Ada Laporan yang Cocok
          </h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Tidak ditemukan bukti penindakan dengan kata kunci &quot;{searchQuery}&quot;. Coba ubah kata kunci atau reset filter kategori.
          </p>
          <button
            onClick={() => {
              setSearchQuery("");
              onFilterChange("all");
            }}
            className="text-xs text-blue-600 font-bold hover:underline cursor-pointer"
          >
            Reset Semua Filter
          </button>
        </div>
      ) : (
        /* Reports Grid (Shipora Card Style with Photos) */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredReports.map((report) => (
          <div
            key={report.id}
            className="bg-white rounded-3xl shadow-soft border border-slate-100 overflow-hidden interactive-card flex flex-col justify-between"
          >
            <div>
              {/* Image Container with Watermark Badge */}
              <div className="relative h-48 bg-slate-900 overflow-hidden group">
                <img
                  src={report.photo_path}
                  alt={report.location_name || "Bukti Penindakan"}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent flex flex-col justify-end p-3 text-[10px] text-white font-mono">
                  <span className="text-amber-300 font-bold flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-amber-400" />
                    {report.latitude.toFixed(4)}, {report.longitude.toFixed(4)}
                  </span>
                  <span>🕒 {new Date(report.created_at).toLocaleTimeString("id-ID")} WIB</span>
                </div>
              </div>

              {/* Body Content */}
              <div className="p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-rose-500 bg-rose-50 px-2.5 py-0.5 rounded-full border border-rose-100">
                    {report.category.replace("_", " ").toUpperCase()}
                  </span>
                  <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" /> Terverifikasi SPJ
                  </span>
                </div>

                <h3 className="text-sm font-extrabold text-slate-900 leading-tight">
                  {report.location_name}
                </h3>

                {/* Team & Reporter Info */}
                <div className="flex items-center justify-between text-[11px] bg-amber-50/60 p-2.5 rounded-xl border border-amber-100/80">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="bg-[#FACC15] text-[#0F172A] text-[10px] font-black px-2 py-0.5 rounded-lg shrink-0">
                      {report.attendance?.schedule?.team?.name || "Regu 2"}
                    </span>
                    <span className="text-slate-700 font-bold truncate">
                      {report.attendance?.user?.name || "Bripda Hendra G."}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-500 font-bold shrink-0 ml-2">
                    {report.attendance?.schedule?.shift?.name || "Shift Pagi"}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs text-slate-600 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                  <div>
                    <span className="text-slate-400">Terlapor:</span>{" "}
                    <b className="text-slate-800">{report.reported_person || "-"}</b>
                  </div>
                  <div>
                    <span className="text-slate-400">Tindakan:</span>{" "}
                    <span className="text-emerald-700 font-semibold">{report.action_taken}</span>
                  </div>
                </div>

                <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                  {report.description}
                </p>
              </div>
            </div>

            {/* Footer Action */}
            <div className="p-5 pt-0">
              <button
                onClick={() => onOpenReportModal(report)}
                className="w-full bg-[#FACC15] hover:bg-[#EAB308] text-[#0F172A] font-extrabold text-xs py-2.5 rounded-2xl shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-98"
              >
                <Eye className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Lihat Bukti Foto Penuh</span>
              </button>
            </div>
          </div>
        ))}
      </div>
      )}
    </div>
  );
}

