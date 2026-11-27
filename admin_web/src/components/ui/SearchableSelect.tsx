"use client";

import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Search, Check, X } from "lucide-react";

export interface SelectOption {
  value: string | number;
  label: string;
  description?: string;
  badge?: string;
  icon?: React.ReactNode;
}

interface SearchableSelectProps {
  label?: string;
  required?: boolean;
  placeholder?: string;
  searchPlaceholder?: string;
  value: string | number;
  onChange: (value: any) => void;
  options: SelectOption[];
  disabled?: boolean;
  className?: string;
}

export default function SearchableSelect({
  label,
  required = false,
  placeholder = "Pilih salah satu...",
  searchPlaceholder = "Ketik untuk mencari...",
  value,
  onChange,
  options,
  disabled = false,
  className = "",
}: SearchableSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Deteksi ruang layar: apakah buka ke bawah atau ke atas agar tidak kepotong
  useEffect(() => {
    if (isOpen && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      // Jika ruang di bawah kurang dari 240px dan di atas lebih lega, buka ke atas
      if (spaceBelow < 240 && spaceAbove > spaceBelow) {
        setOpenUpward(true);
      } else {
        setOpenUpward(false);
      }
    }
  }, [isOpen]);

  // Cari opsi terpilih
  const selectedOption = options.find((opt) => String(opt.value) === String(value));

  // Filter opsi berdasarkan pencarian
  const filteredOptions = options.filter((opt) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    const matchLabel = opt.label.toLowerCase().includes(q);
    const matchDesc = opt.description ? opt.description.toLowerCase().includes(q) : false;
    const matchBadge = opt.badge ? opt.badge.toLowerCase().includes(q) : false;
    return matchLabel || matchDesc || matchBadge;
  });

  // Tutup dropdown saat klik di luar
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setSearchQuery("");
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  // Auto focus search input saat dropdown terbuka
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    }
  }, [isOpen]);

  // Handle keyboard ESC
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
        setSearchQuery("");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const handleSelect = (val: string | number) => {
    onChange(val);
    setIsOpen(false);
    setSearchQuery("");
  };

  return (
    <div className={`space-y-1.5 relative ${className}`} ref={containerRef}>
      {label && (
        <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
          <span>
            {label} {required && <span className="text-rose-500">*</span>}
          </span>
          {options.length > 4 && (
            <span className="text-[10px] text-slate-400 font-normal">
              {options.length} pilihan
            </span>
          )}
        </label>
      )}

      {/* Trigger Button */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={`w-full bg-slate-50 border transition-all rounded-2xl px-4 py-2.5 text-xs font-medium text-left flex items-center justify-between gap-2 cursor-pointer ${
          isOpen
            ? "border-amber-400 bg-white ring-2 ring-amber-100 shadow-xs"
            : "border-slate-200 hover:border-slate-300 hover:bg-slate-100/60"
        } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
      >
        <div className="flex items-center gap-2.5 truncate">
          {selectedOption?.icon && (
            <span className="shrink-0 text-slate-600">{selectedOption.icon}</span>
          )}
          {selectedOption ? (
            <div className="truncate flex items-center gap-2">
              <span className="font-bold text-slate-900">{selectedOption.label}</span>
              {selectedOption.badge && (
                <span className="text-[10px] font-extrabold bg-[#0F172A] text-[#FACC15] px-2 py-0.5 rounded-full shrink-0">
                  {selectedOption.badge}
                </span>
              )}
            </div>
          ) : (
            <span className="text-slate-400">{placeholder}</span>
          )}
        </div>

        <ChevronDown
          className={`w-4 h-4 text-slate-400 transition-transform duration-200 shrink-0 ${
            isOpen ? "rotate-180 text-amber-500" : ""
          }`}
        />
      </button>

      {/* Floating Dropdown Menu (Dinamis: Buka Ke Atas / Ke Bawah) */}
      {isOpen && (
        <div
          className={`absolute left-0 right-0 z-50 bg-white rounded-2xl shadow-2xl border border-slate-200/90 overflow-hidden animate-scale-up ${
            openUpward ? "bottom-full mb-1.5 shadow-amber-500/10" : "top-full mt-1.5"
          }`}
        >
          {/* Search Box Input */}
          <div className="p-2.5 border-b border-slate-100 bg-slate-50/70">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-8 py-2 text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-amber-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="w-5 h-5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-400 hover:text-slate-700 absolute right-2 top-1/2 -translate-y-1/2 flex items-center justify-center cursor-pointer transition-all"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          {/* Options List */}
          <div className="max-h-56 overflow-y-auto p-1.5 space-y-1 scrollbar-thin">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((opt) => {
                const isSelected = String(opt.value) === String(value);
                return (
                  <button
                    key={String(opt.value)}
                    type="button"
                    onClick={() => handleSelect(opt.value)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-medium transition-all flex items-center justify-between gap-2 cursor-pointer ${
                      isSelected
                        ? "bg-[#0F172A] text-white font-bold"
                        : "hover:bg-amber-50/70 text-slate-700 hover:text-slate-900"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      {opt.icon && (
                        <span className={`shrink-0 ${isSelected ? "text-[#FACC15]" : "text-slate-500"}`}>
                          {opt.icon}
                        </span>
                      )}
                      <div className="truncate">
                        <div className="flex items-center gap-2 truncate">
                          <span className={isSelected ? "text-white font-extrabold" : "text-slate-900"}>
                            {opt.label}
                          </span>
                          {opt.badge && (
                            <span
                              className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded-md ${
                                isSelected
                                  ? "bg-[#FACC15] text-slate-950"
                                  : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {opt.badge}
                            </span>
                          )}
                        </div>
                        {opt.description && (
                          <p
                            className={`text-[10px] mt-0.5 truncate ${
                              isSelected ? "text-slate-300" : "text-slate-400"
                            }`}
                          >
                            {opt.description}
                          </p>
                        )}
                      </div>
                    </div>

                    {isSelected && (
                      <Check className="w-4 h-4 text-[#FACC15] shrink-0" />
                    )}
                  </button>
                );
              })
            ) : (
              <div className="p-4 text-center text-xs text-slate-400">
                <p className="font-semibold">Pilihan tidak ditemukan</p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Coba ketik kata kunci lain
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}