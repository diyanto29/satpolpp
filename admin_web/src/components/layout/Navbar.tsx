"use client";

import React from "react";
import { Shield, Search, Bell, Plus } from "lucide-react";

interface NavbarProps {
  onOpenScheduleModal: () => void;
}

export default function Navbar({ onOpenScheduleModal }: NavbarProps) {
  return (
    <header className="h-[76px] bg-white border-b border-slate-100 px-6 sm:px-8 flex items-center justify-between sticky top-0 z-30 shadow-sm">
      <div className="flex items-center gap-8 lg:gap-10">
        {/* Brand Logo with Gold Badge */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#FACC15] flex items-center justify-center text-slate-900 font-black shadow-sm transition-transform hover:scale-105">
            <Shield className="w-5 h-5 fill-slate-900 stroke-slate-900" />
          </div>
          <div>
            <span className="text-base font-extrabold text-slate-900 tracking-tight block">
              SATPOL PP
            </span>
            <span className="text-[11px] block font-medium text-slate-400 -mt-0.5">
              Control Center
            </span>
          </div>
        </div>

        {/* Navigation Tabs (Shipora Pill Style) */}
        <nav className="hidden md:flex items-center gap-1.5">
          <button className="px-4 py-2 rounded-full text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-all">
            Dashboard
          </button>
          <button 
            onClick={onOpenScheduleModal}
            className="px-4 py-2 rounded-full text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-all"
          >
            Piket & Roster
          </button>
          <button className="px-4 py-2 rounded-full text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-all">
            Data Personil
          </button>
          <button className="px-4 py-2 rounded-full text-xs font-bold text-slate-900 bg-[#FACC15]/20 border border-[#FACC15]/40 flex items-center gap-2 shadow-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Live Tracking
          </button>
          <button className="px-4 py-2 rounded-full text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-all">
            Tilok Patroli
          </button>
          <button className="px-4 py-2 rounded-full text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-all">
            Laporan SPJ
          </button>
        </nav>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-3.5 sm:gap-4">
        {/* Search Bar Pill */}
        <div className="relative hidden lg:block">
          <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Cari personil, regu, tilok..."
            className="bg-slate-50 border border-slate-200/80 rounded-full pl-9 pr-4 py-2 text-xs w-56 focus:w-64 focus:outline-none focus:border-amber-400 focus:bg-white transition-all"
          />
        </div>

        {/* Notifications */}
        <button className="w-10 h-10 rounded-full bg-slate-50 border border-slate-200/80 flex items-center justify-center text-slate-600 hover:bg-slate-100 transition-all relative hover:scale-105 active:scale-95">
          <Bell className="w-4 h-4" />
          <span className="w-2 h-2 rounded-full bg-rose-500 absolute top-2.5 right-2.5 ring-2 ring-white"></span>
        </button>

        {/* Signature Yellow Pill CTA */}
        <button
          onClick={onOpenScheduleModal}
          className="bg-[#FACC15] hover:bg-[#EAB308] text-[#0F172A] font-bold text-xs px-5 py-2.5 rounded-full flex items-center gap-2 shadow-sm transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>+ Buat Jadwal Piket</span>
        </button>

        {/* User Profile Avatar */}
        <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200">
          <div className="w-9 h-9 rounded-full bg-slate-900 text-[#FACC15] flex items-center justify-center font-bold text-xs ring-2 ring-[#FACC15] shadow-xs">
            KM
          </div>
          <div className="hidden xl:block text-left leading-tight">
            <div className="text-xs font-bold text-slate-900">Komandan Mako</div>
            <div className="text-[10px] text-slate-400">Super Admin</div>
          </div>
        </div>
      </div>
    </header>
  );
}

