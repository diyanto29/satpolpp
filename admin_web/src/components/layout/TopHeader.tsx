"use client";

import React, { useState } from "react";
import { Search, Bell, Plus, Download } from "lucide-react";
import ExportPeriodModal from "@/components/reports/ExportPeriodModal";
import { useAuth } from "@/context/AuthContext";

interface TopHeaderProps {
  onOpenScheduleModal: () => void;
  onOpenExportModal?: () => void;
}

export default function TopHeader({ onOpenScheduleModal, onOpenExportModal }: TopHeaderProps) {
  const { profile } = useAuth();
  const [internalExportOpen, setInternalExportOpen] = useState(false);

  const handleExportClick = () => {
    if (onOpenExportModal) {
      onOpenExportModal();
    } else {
      setInternalExportOpen(true);
    }
  };

  return (
    <>
      <header className="h-[74px] bg-white border-b border-slate-100 px-6 sm:px-8 flex items-center justify-between sticky top-0 z-20 shadow-xs">
        {/* Page Title & Status Pill */}
        <div className="flex items-center gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-lg font-extrabold text-slate-900 tracking-tight">
                Live Tracking & Linimasa Patroli
              </h1>
              <span className="text-[10px] font-bold bg-[#FACC15]/20 text-slate-900 px-2.5 py-0.5 rounded-full border border-[#FACC15]/40 flex items-center gap-1.5 animate-pulse-gold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                Shift Pagi (08:00 - 20:00)
              </span>
            </div>
            <p className="text-[11px] text-slate-400 -mt-0.5 hidden sm:block">
              Piket Pos Pendopo & Pos Mako • Regu Operasional
            </p>
          </div>
        </div>

        {/* Right Toolset */}
        <div className="flex items-center gap-3">
          {/* Search Pill */}
          <div className="relative hidden md:block">
            <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Cari personil, regu, tilok..."
              className="bg-slate-50 border border-slate-200/80 rounded-full pl-9 pr-4 py-2 text-xs w-48 lg:w-60 focus:outline-none focus:border-amber-400 focus:bg-white transition-all"
            />
          </div>

          {/* Notifications */}
          <button className="w-9 h-9 rounded-full bg-slate-50 border border-slate-200/80 flex items-center justify-center text-slate-600 hover:bg-slate-100 transition-transform active:scale-90 relative cursor-pointer">
            <Bell className="w-4 h-4" />
            <span className="w-2 h-2 rounded-full bg-rose-500 absolute top-2 right-2 ring-2 ring-white"></span>
          </button>

          {/* Export SPJ (PDF/Excel Periode) */}
          <button
            onClick={handleExportClick}
            className="bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold text-xs px-4 py-2.5 rounded-full border border-slate-200/80 flex items-center gap-2 transition-all hover:scale-105 active:scale-95 cursor-pointer hidden sm:flex"
            title="Cetak SPJ Periode (Bulanan / Triwulan 3 Bulan / Custom)"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Ekspor SPJ & Periode</span>
          </button>

          {/* Signature Yellow Pill CTA */}
          <button
            onClick={onOpenScheduleModal}
            className="bg-[#FACC15] hover:bg-[#EAB308] text-[#0F172A] font-extrabold text-xs px-5 py-2.5 rounded-full flex items-center gap-2 shadow-sm transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>+ Buat Jadwal</span>
          </button>

          {/* User Profile Pill in TopHeader */}
          {profile && (
            <div className="hidden xl:flex items-center gap-2 pl-2 border-l border-slate-200/80">
              <div className="w-8 h-8 rounded-full bg-slate-900 text-[#FACC15] flex items-center justify-center font-black text-xs ring-2 ring-[#FACC15]/40 shrink-0 overflow-hidden">
                {profile.avatarUrl ? (
                  <img
                    src={profile.avatarUrl}
                    alt={profile.name || "Admin"}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  (profile.name || "AS").trim().slice(0, 2).toUpperCase()
                )}
              </div>
              <div className="text-left">
                <p className="text-xs font-black text-slate-800 leading-tight truncate max-w-[120px]">
                  {(profile.name || "Administrator").split(" ")[0]}
                </p>
                <p className="text-[9px] font-bold text-emerald-600">Admin Mako</p>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Internal Export Modal if invoked from TopHeader */}
      <ExportPeriodModal
        isOpen={internalExportOpen}
        onClose={() => setInternalExportOpen(false)}
      />
    </>
  );
}
