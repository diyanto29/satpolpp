"use client";

import React, { useState, useEffect } from "react";
import { X, Award, AlertCircle } from "lucide-react";
import { PositionItem } from "@/lib/supabase/services";
import SearchableSelect, { SelectOption } from "@/components/ui/SearchableSelect";

interface PositionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (item: PositionItem) => void;
  positionToEdit?: PositionItem | null;
}

const categoryOptions: SelectOption[] = [
  {
    value: "Pelaksana Lapangan",
    label: "Pelaksana Lapangan",
    description: "Petugas garda depan patroli & penertiban di wilayah",
    badge: "Lapangan",
  },
  {
    value: "Komando Regu",
    label: "Komando Regu",
    description: "Danru, Wadanru, dan koordinator regu piket",
    badge: "Komando",
  },
  {
    value: "Operasional Mako",
    label: "Operasional Mako",
    description: "Petugas piket siaga mako, administrasi & posko induk",
    badge: "Mako",
  },
  {
    value: "Pimpinan",
    label: "Pimpinan Dinas",
    description: "Kasatpol PP, Sekretaris Dinas, Kabid & Kasi Operasional",
    badge: "Eksekutif",
  },
];

const roleLevelOptions: SelectOption[] = [
  {
    value: "anggota",
    label: "Anggota Mobile (Android)",
    description: "Akses aplikasi mobile: presensi GPS, tilok, & kirim laporan",
    badge: "Android App",
  },
  {
    value: "admin",
    label: "Admin Web & Monitoring",
    description: "Akses penuh admin web, jadwal shift, posko, tilok & live GPS",
    badge: "Web Admin",
  },
  {
    value: "pimpinan",
    label: "Pimpinan / Kasatpol (Eksekutif)",
    description: "Akses pantauan eksekutif pimpinan & ekspor rekap SPJ kegiatan",
    badge: "Eksekutif",
  },
];

export default function PositionModal({
  isOpen,
  onClose,
  onSuccess,
  positionToEdit,
}: PositionModalProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<PositionItem["category"]>("Pelaksana Lapangan");
  const [roleLevel, setRoleLevel] = useState<PositionItem["role_level"]>("anggota");
  const [description, setDescription] = useState("");
  const [quota, setQuota] = useState(10);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    if (positionToEdit) {
      setTitle(positionToEdit.title);
      setCategory(positionToEdit.category);
      setRoleLevel(positionToEdit.role_level);
      setDescription(positionToEdit.description);
      setQuota(positionToEdit.quota || 10);
    } else {
      setTitle("");
      setCategory("Pelaksana Lapangan");
      setRoleLevel("anggota");
      setDescription("");
      setQuota(10);
    }
    setErrorMsg(null);
    setIsClosing(false);
  }, [positionToEdit, isOpen]);

  if (!isOpen) return null;

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      onClose();
    }, 200);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg("Nama jabatan dinas wajib diisi.");
      return;
    }

    const payload: PositionItem = {
      id: positionToEdit ? positionToEdit.id : title.toLowerCase().replace(/[^a-z0-9]/g, "_"),
      title: title.trim(),
      category,
      role_level: roleLevel,
      description: description.trim(),
      quota: Number(quota),
    };

    onSuccess(payload);
    handleClose();
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto bg-slate-900/60 backdrop-blur-xs transition-opacity duration-200 ${
        isClosing ? "animate-backdrop-out" : "animate-backdrop-in"
      }`}
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div
        className={`bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[min(92vh,720px)] flex flex-col my-auto border border-slate-100 relative overflow-hidden ${
          isClosing ? "animate-modal-out" : "animate-modal-pop"
        }`}
      >
        {/* Header */}
        <div className="bg-[#0F172A] px-7 py-5 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#FACC15] flex items-center justify-center text-slate-950 font-black shadow-sm">
              <Award className="w-6 h-6 text-slate-950" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white">
                {positionToEdit ? "Edit Master Jabatan" : "Tambah Jabatan Dinas"}
              </h2>
              <p className="text-xs text-slate-400">Pengaturan peran dinas, hierarki & hak akses aplikasi dinas</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-7 space-y-5 overflow-y-auto flex-1 min-h-0 scrollbar-thin">
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-2.5 text-xs text-rose-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">
              Nama Jabatan / Posisi <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: Danru, Anggota Patroli, PPNS Penindak"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 focus:border-amber-400 focus:bg-white rounded-2xl px-4 py-2.5 text-xs font-medium text-slate-900 focus:outline-none transition-all"
            />
          </div>

          {/* Searchable Dropdowns for Kategori & Hak Akses */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <SearchableSelect
                label="Kategori Penugasan"
                placeholder="Pilih kategori..."
                searchPlaceholder="Cari kategori..."
                value={category}
                onChange={(val) => setCategory(val as any)}
                options={categoryOptions}
                required
              />
            </div>

            <div>
              <SearchableSelect
                label="Hak Akses Aplikasi"
                placeholder="Pilih hak akses..."
                searchPlaceholder="Cari hak akses peran..."
                value={roleLevel}
                onChange={(val) => setRoleLevel(val as any)}
                options={roleLevelOptions}
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">
              Deskripsi Tugas & Kewenangan
            </label>
            <textarea
              rows={3}
              placeholder="Jelaskan ruang lingkup tugas dinas untuk posisi ini..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 focus:border-amber-400 focus:bg-white rounded-2xl px-4 py-2.5 text-xs font-medium text-slate-900 focus:outline-none transition-all"
            />
          </div>

          {/* Sticky Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 shrink-0 sticky bottom-0 bg-white/95 backdrop-blur-xs py-2">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 rounded-2xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-all cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="bg-[#0F172A] hover:bg-slate-800 text-[#FACC15] font-black text-xs px-6 py-2.5 rounded-2xl shadow-sm transition-all cursor-pointer"
            >
              {positionToEdit ? "Simpan Perubahan" : "Tambah Jabatan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
