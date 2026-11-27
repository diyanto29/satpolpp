"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Shield,
  Radio,
  CalendarDays,
  MapPin,
  Camera,
  Users,
  User,
  FileText,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  LogOut,
  Clock,
  Building2,
  Award,
  Layers,
  CheckCircle2,
} from "lucide-react";

import { useAuth } from "@/context/AuthContext";

interface SidebarProps {
  onOpenScheduleModal?: () => void;
}

export default function Sidebar({ onOpenScheduleModal }: SidebarProps) {
  const { profile, signOut } = useAuth();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const pathname = usePathname();
  const [isLaporanExpanded, setIsLaporanExpanded] = useState(true);

  const mainNavItems = [
    { href: "/", label: "Live Tracking", icon: Radio, badge: "Live", badgeColor: "bg-emerald-500 text-white" },
    { href: "/kehadiran", label: "Rekap Kehadiran", icon: CheckCircle2, badge: "SPJ", badgeColor: "bg-blue-600 text-white" },
    { href: "/jadwal", label: "Piket & Roster", icon: CalendarDays },
    { href: "/tilok", label: "Target Tilok", icon: MapPin },
  ];

  const laporanChildItems = [
    { href: "/laporan/personil", label: "Linimasa Personil", icon: User },
    { href: "/laporan/regu", label: "Aktivitas Regu", icon: Users },
    { href: "/laporan/shift", label: "Rekap Shift & Posko", icon: Calendar },
    { href: "/laporan", label: "Galeri Bukti Foto", icon: Camera },
  ];

  const masterNavItems = [
    { href: "/master/shift", label: "Shift Dinas", icon: Clock },
    { href: "/master/regu", label: "Regu Operasional", icon: Users },
    { href: "/master/posko", label: "Area Posko", icon: Building2 },
    { href: "/master/jabatan", label: "Master Jabatan", icon: Award },
  ];

  return (
    <aside
      className={`bg-white border-r border-slate-100 flex flex-col justify-between transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] z-40 sticky top-0 h-screen shadow-soft ${
        isCollapsed ? "w-20 p-3" : "w-64 p-5"
      }`}
    >
      {/* Top Brand & Toggle */}
      <div className="pb-4 border-b border-slate-100 shrink-0">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 overflow-hidden group">
            <div className="w-10 h-10 rounded-2xl bg-[#FACC15] flex items-center justify-center text-slate-900 font-black shadow-sm flex-shrink-0 transition-transform group-hover:scale-105">
              <Shield className="w-5 h-5 fill-slate-900 stroke-slate-900" />
            </div>
            {!isCollapsed && (
              <div className="leading-tight animate-card-slide">
                <span className="text-sm font-extrabold text-slate-900 tracking-tight block">
                  SATPOL PP
                </span>
                <span className="text-[10px] font-semibold text-slate-400 block">
                  Indramayu Center
                </span>
              </div>
            )}
          </Link>

          {/* Collapse Button */}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="w-7 h-7 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200/80 flex items-center justify-center text-slate-500 hover:text-slate-900 transition-transform active:scale-90 cursor-pointer"
            title={isCollapsed ? "Buka Sidebar" : "Ciutkan Sidebar"}
          >
            {isCollapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Scrollable Navigation Sections */}
      <div className="flex-1 min-h-0 overflow-y-auto scrollbar-none py-2">
        {/* Navigation Section 1: Pemantauan Utama */}
        <div className="space-y-1">
          {!isCollapsed && (
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 px-3 block mb-1.5">
              Pemantauan Utama
            </span>
          )}

          {mainNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all duration-200 cursor-pointer group ${
                  isActive
                    ? "bg-[#FACC15] text-[#0F172A] shadow-sm scale-[1.02]"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-50 hover:translate-x-1"
                } ${isCollapsed ? "justify-center px-0" : ""}`}
                title={item.label}
              >
                <Icon
                  className={`w-4 h-4 flex-shrink-0 ${
                    isActive ? "text-slate-900 stroke-[2.5]" : "text-slate-400 group-hover:text-slate-700"
                  }`}
                />
                {!isCollapsed && (
                  <span className="flex-1 text-left whitespace-nowrap overflow-hidden text-ellipsis">
                    {item.label}
                  </span>
                )}
                {!isCollapsed && item.badge && (
                  <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full ${item.badgeColor} animate-pulse`}>
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        {/* Navigation Section 2: Operasional & Laporan */}
        <div className="mt-5 space-y-1">
          {!isCollapsed && (
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 px-3 block mb-1.5">
              Operasional & SPJ
            </span>
          )}

          {/* Expandable Parent Menu: Audit & Laporan with Child Menus */}
          <div className="space-y-1">
            <button
              onClick={() => {
                if (isCollapsed) {
                  setIsCollapsed(false);
                  setIsLaporanExpanded(true);
                } else {
                  setIsLaporanExpanded(!isLaporanExpanded);
                }
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all duration-200 cursor-pointer group ${
                pathname.startsWith("/laporan")
                  ? "bg-[#0F172A] text-[#FACC15] shadow-xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              } ${isCollapsed ? "justify-center px-0" : ""}`}
              title="Audit & Laporan Lapangan"
            >
              <div className="flex items-center gap-3 min-w-0">
                <FileText
                  className={`w-4 h-4 flex-shrink-0 ${
                    pathname.startsWith("/laporan")
                      ? "text-[#FACC15] stroke-[2.5]"
                      : "text-slate-400 group-hover:text-slate-700"
                  }`}
                />
                {!isCollapsed && (
                  <span className="flex-1 text-left whitespace-nowrap overflow-hidden text-ellipsis">
                    Audit & Laporan
                  </span>
                )}
              </div>
              {!isCollapsed && (
                <ChevronDown
                  className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 shrink-0 ${
                    isLaporanExpanded ? "rotate-180 text-[#FACC15]" : ""
                  }`}
                />
              )}
            </button>

            {/* Child Menus List (Visible when expanded) */}
            {!isCollapsed && isLaporanExpanded && (
              <div className="pl-3 ml-3 border-l-2 border-slate-100 space-y-1 py-1 animate-fade-in">
                {laporanChildItems.map((child) => {
                  const Icon = child.icon;
                  const isChildActive = pathname === child.href;
                  return (
                    <Link
                      key={child.href}
                      href={child.href}
                      className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all duration-150 cursor-pointer ${
                        isChildActive
                          ? "bg-[#FACC15] text-[#0F172A] shadow-xs font-black"
                          : "text-slate-500 hover:text-slate-900 hover:bg-slate-100/70"
                      }`}
                    >
                      <Icon
                        className={`w-3.5 h-3.5 flex-shrink-0 ${
                          isChildActive ? "text-[#0F172A] stroke-[2.5]" : "text-slate-400"
                        }`}
                      />
                      <span className="truncate">{child.label}</span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Manajemen User (Data Personil) */}
          <Link
            href="/personil"
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all duration-200 cursor-pointer group ${
              pathname === "/personil"
                ? "bg-[#FACC15] text-[#0F172A] shadow-sm scale-[1.02]"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-50 hover:translate-x-1"
            } ${isCollapsed ? "justify-center px-0" : ""}`}
            title="Manajemen User & Personil"
          >
            <Users
              className={`w-4 h-4 flex-shrink-0 ${
                pathname === "/personil"
                  ? "text-slate-900 stroke-[2.5]"
                  : "text-slate-400 group-hover:text-slate-700"
              }`}
            />
            {!isCollapsed && (
              <span className="flex-1 text-left whitespace-nowrap overflow-hidden text-ellipsis">
                Manajemen User
              </span>
            )}
          </Link>
        </div>

        {/* Navigation Section 3: Master Data */}
        <div className="mt-5 space-y-1">
          {!isCollapsed && (
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 px-3 block mb-1.5 flex items-center justify-between">
              <span>Master Data</span>
              <span className="text-[9px] bg-slate-100 text-slate-500 font-bold px-1.5 py-0.2 rounded-md">
                Admin
              </span>
            </span>
          )}

          {masterNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`w-full flex items-center gap-3 px-3.5 py-2 rounded-2xl text-xs font-bold transition-all duration-200 cursor-pointer group ${
                  isActive
                    ? "bg-[#FACC15] text-[#0F172A] shadow-sm scale-[1.02]"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-50 hover:translate-x-1"
                } ${isCollapsed ? "justify-center px-0" : ""}`}
                title={item.label}
              >
                <Icon
                  className={`w-4 h-4 flex-shrink-0 ${
                    isActive ? "text-slate-900 stroke-[2.5]" : "text-slate-400 group-hover:text-slate-700"
                  }`}
                />
                {!isCollapsed && (
                  <span className="flex-1 text-left whitespace-nowrap overflow-hidden text-ellipsis">
                    {item.label}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Bottom Profile & Logout */}
      <div className="pt-3 border-t border-slate-100 shrink-0">
        <div className={`flex items-center gap-3 p-2 rounded-2xl hover:bg-slate-50 transition-colors ${isCollapsed ? "justify-center" : ""}`}>
          <div className="relative flex-shrink-0">
            {profile?.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={profile.name || "Admin"}
                className="w-10 h-10 rounded-full object-cover ring-2 ring-[#FACC15]"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-slate-900 text-[#FACC15] flex items-center justify-center font-extrabold text-xs ring-2 ring-[#FACC15]">
                {(profile?.name || "KM")
                  .trim()
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
            )}
            <span className="w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-white absolute bottom-0 right-0 animate-pulse"></span>
          </div>

          {!isCollapsed && (
            <div className="flex-1 overflow-hidden min-w-0">
              <h4 className="text-xs font-extrabold text-slate-900 whitespace-nowrap overflow-hidden text-ellipsis">
                {profile?.name || "Komandan Mako"}
              </h4>
              <p className="text-[10px] text-slate-400 font-medium truncate">
                {profile?.email || "satpolpp883@gmail.com"}
              </p>
            </div>
          )}

          {!isCollapsed && (
            <button
              onClick={() => {
                if (confirm("Apakah Anda yakin ingin keluar dari sistem monitoring Satpol PP?")) {
                  signOut();
                }
              }}
              className="w-7 h-7 rounded-full bg-slate-100 hover:bg-rose-50 text-slate-400 hover:text-rose-600 flex items-center justify-center transition-colors cursor-pointer"
              title="Keluar / Logout"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
