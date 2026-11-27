"use client";

/**
 * ============================================================================
 * [SKRIPSI - BAB 3 & 4] KOMPONEN PEMILIH TANGGAL HORISONTAL (DATE SCROLLER)
 * ============================================================================
 * Memungkinkan administrator memindai rekam jejak linimasa personil atau regu
 * pada deret tanggal dengan satu sentuhan. Default otomatis 'Hari Ini'.
 */

import React, { useRef, useEffect, useMemo } from "react";
import { ChevronLeft, ChevronRight, Calendar, Sparkles, Filter } from "lucide-react";

interface HorizontalDateScrollerProps {
  selectedDate: string; // YYYY-MM-DD
  onSelectDate: (date: string) => void;
  dutyDates?: Record<string, boolean>; // map YYYY-MM-DD -> boolean
}

export default function HorizontalDateScroller({
  selectedDate,
  onSelectDate,
  dutyDates = {},
}: HorizontalDateScrollerProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Generate 14 hari: 10 hari ke belakang sampai 3 hari ke depan
  const today = new Date();
  const todayStr = today.toISOString().split("T")[0];

  const dates = useMemo(() => {
    const list = Array.from({ length: 14 }).map((_, i) => {
      const d = new Date();
      d.setDate(today.getDate() - 10 + i);
      const dateStr = d.toISOString().split("T")[0];
      const dayName = d.toLocaleDateString("id-ID", { weekday: "short" });
      const dayNumber = d.getDate();
      const monthName = d.toLocaleDateString("id-ID", { month: "short" });
      const isToday = dateStr === todayStr;

      return {
        dateStr,
        dayName,
        dayNumber,
        monthName,
        isToday,
        isCustom: false,
        hasDuty: dutyDates[dateStr] ?? (i % 2 === 0 || isToday),
      };
    });

    // Jika selectedDate custom di luar rentang 14 hari, masukkan ke list secara otomatis
    const exists = list.some((item) => item.dateStr === selectedDate);
    if (!exists) {
      const customD = new Date(selectedDate);
      if (!isNaN(customD.getTime())) {
        const customItem = {
          dateStr: selectedDate,
          dayName: customD.toLocaleDateString("id-ID", { weekday: "short" }),
          dayNumber: customD.getDate(),
          monthName: customD.toLocaleDateString("id-ID", { month: "short" }),
          isToday: selectedDate === todayStr,
          isCustom: true,
          hasDuty: dutyDates[selectedDate] ?? true,
        };
        return [...list, customItem].sort((a, b) => a.dateStr.localeCompare(b.dateStr));
      }
    }
    return list;
  }, [selectedDate, todayStr, dutyDates]);

  const handleScroll = (direction: "left" | "right") => {
    if (scrollContainerRef.current) {
      const offset = direction === "left" ? -240 : 240;
      scrollContainerRef.current.scrollBy({ left: offset, behavior: "smooth" });
    }
  };

  // Auto-scroll ke tanggal aktif saat mount
  useEffect(() => {
    if (scrollContainerRef.current) {
      const activeEl = scrollContainerRef.current.querySelector('[data-active="true"]');
      if (activeEl) {
        activeEl.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      }
    }
  }, [selectedDate]);

  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split("T")[0];

  return (
    <div className="bg-white p-4 sm:p-5 rounded-3xl shadow-soft border border-slate-100 space-y-3">
      {/* Top Controls: Label & Quick Action Buttons */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-1">
        <div className="flex flex-wrap items-center gap-2">
          <Calendar className="w-4 h-4 text-slate-500" />
          <span className="text-xs font-extrabold text-slate-800">
            Pilih Tanggal Penugasan:
          </span>
          <span className="text-[11px] font-bold text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded-full font-mono border border-slate-200">
            {new Date(selectedDate).toLocaleDateString("id-ID", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Quick Preset Buttons */}
          <button
            onClick={() => onSelectDate(todayStr)}
            className={`px-3 py-1 rounded-full text-[11px] font-extrabold transition-all flex items-center gap-1 cursor-pointer ${
              selectedDate === todayStr
                ? "bg-[#0F172A] text-[#FACC15] shadow-xs"
                : "bg-slate-100 hover:bg-slate-200 text-slate-700"
            }`}
          >
            <Sparkles className="w-3 h-3 text-[#FACC15]" />
            <span>Hari Ini</span>
          </button>
          <button
            onClick={() => onSelectDate(yesterdayStr)}
            className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
              selectedDate === yesterdayStr
                ? "bg-[#0F172A] text-[#FACC15] shadow-xs"
                : "bg-slate-100 hover:bg-slate-200 text-slate-700"
            }`}
          >
            Kemarin
          </button>

          {/* Custom Date Input Picker */}
          <div className="flex items-center gap-1.5 bg-slate-50 hover:bg-slate-100 px-3 py-1 rounded-full border border-slate-200 transition-all">
            <span className="text-[10px] font-bold uppercase text-slate-500">
              Custom:
            </span>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => {
                if (e.target.value) onSelectDate(e.target.value);
              }}
              className="bg-transparent text-xs font-bold text-slate-800 outline-none cursor-pointer font-mono"
              title="Pilih Tanggal Bebas"
            />
          </div>

          {/* Arrows */}
          <div className="hidden sm:flex items-center gap-1 ml-1 border-l border-slate-200 pl-2">
            <button
              onClick={() => handleScroll("left")}
              className="w-7 h-7 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200/80 flex items-center justify-center text-slate-600 transition-all cursor-pointer active:scale-95"
              title="Geser Mundur"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleScroll("right")}
              className="w-7 h-7 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200/80 flex items-center justify-center text-slate-600 transition-all cursor-pointer active:scale-95"
              title="Geser Maju"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal Scroller Carousel */}
      <div
        ref={scrollContainerRef}
        className="flex items-center gap-2.5 overflow-x-auto pb-2 pt-1 scrollbar-none scroll-smooth select-none"
      >
        {dates.map((item) => {
          const isSelected = item.dateStr === selectedDate;
          return (
            <button
              key={item.dateStr}
              data-active={isSelected}
              onClick={() => onSelectDate(item.dateStr)}
              className={`flex-shrink-0 flex flex-col items-center justify-center min-w-[70px] sm:min-w-[78px] py-2.5 px-3 rounded-2xl transition-all duration-200 cursor-pointer relative ${
                isSelected
                  ? "bg-[#FACC15] text-[#0F172A] shadow-md scale-105 font-black ring-2 ring-[#FACC15]/40"
                  : "bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-100"
              }`}
            >
              {/* Today or Custom Pill Badge */}
              {item.isToday ? (
                <span
                  className={`text-[8px] font-black uppercase px-1.5 py-0.2 rounded-full mb-1 tracking-wider ${
                    isSelected ? "bg-[#0F172A] text-[#FACC15]" : "bg-emerald-600 text-white"
                  }`}
                >
                  Hari Ini
                </span>
              ) : item.isCustom ? (
                <span
                  className={`text-[8px] font-black uppercase px-1.5 py-0.2 rounded-full mb-1 tracking-wider ${
                    isSelected ? "bg-[#0F172A] text-[#FACC15]" : "bg-blue-600 text-white"
                  }`}
                >
                  Pilihan
                </span>
              ) : null}

              {/* Day Name */}
              <span
                className={`text-[11px] uppercase tracking-wider ${
                  isSelected ? "text-[#0F172A] font-black" : "text-slate-400 font-bold"
                }`}
              >
                {item.dayName}
              </span>

              {/* Day Number */}
              <span
                className={`text-lg sm:text-xl font-extrabold leading-tight my-0.5 ${
                  isSelected ? "text-[#0F172A]" : "text-slate-800"
                }`}
              >
                {item.dayNumber}
              </span>

              {/* Month */}
              <span
                className={`text-[10px] ${
                  isSelected ? "text-[#0F172A] font-bold" : "text-slate-400"
                }`}
              >
                {item.monthName}
              </span>

              {/* Duty Indicator Dot */}
              <div className="mt-1 flex items-center justify-center">
                {item.hasDuty ? (
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isSelected ? "bg-[#0F172A]" : "bg-emerald-500 animate-pulse"
                    }`}
                    title="Ada Riwayat Dinas"
                  ></span>
                ) : (
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isSelected ? "bg-amber-800/40" : "bg-slate-300"
                    }`}
                    title="Lepas Dinas"
                  ></span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

