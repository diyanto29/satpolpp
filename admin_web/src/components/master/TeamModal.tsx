"use client";

import React, { useState, useEffect } from "react";
import { X, Users, AlertCircle, Crown, Shield } from "lucide-react";
import { insertTeam, updateTeam, TeamItem, fetchUsers, updateUser } from "@/lib/supabase/services";
import SearchableSelect, { SelectOption } from "@/components/ui/SearchableSelect";

interface TeamModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  teamToEdit?: TeamItem | null;
  users?: any[];
}

export default function TeamModal({
  isOpen,
  onClose,
  onSuccess,
  teamToEdit,
  users: initialUsers,
}: TeamModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [danruId, setDanruId] = useState<number | string>(0);
  const [personnelList, setPersonnelList] = useState<any[]>(initialUsers || []);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isClosing, setIsClosing] = useState(false);

  // Muat daftar personil jika belum ada dari prop
  useEffect(() => {
    if (isOpen) {
      if (!initialUsers || initialUsers.length === 0) {
        fetchUsers().then((data) => {
          setPersonnelList(data || []);
        });
      } else {
        setPersonnelList(initialUsers);
      }
    }
  }, [isOpen, initialUsers]);

  useEffect(() => {
    if (teamToEdit) {
      setName(teamToEdit.name);
      setDescription(teamToEdit.description || "");

      // Deteksi Danru dari daftar personil yang ada di regu ini
      if (personnelList && personnelList.length > 0) {
        const found = personnelList.find(
          (u) =>
            u.team_id === teamToEdit.id &&
            (u.position_title?.toLowerCase().includes("danru") ||
              u.name.toLowerCase().includes("danru"))
        );
        setDanruId(found ? found.id : 0);
      } else {
        setDanruId(0);
      }
    } else {
      setName("");
      setDescription("");
      setDanruId(0);
    }
    setErrorMsg(null);
    setIsClosing(false);
  }, [teamToEdit, isOpen, personnelList]);

  if (!isOpen) return null;

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      onClose();
    }, 200);
  };

  // Bangun opsi SearchableSelect untuk Danru
  const danruOptions: SelectOption[] = [
    {
      value: 0,
      label: "— Belum Ditentukan (Tanpa Danru Khusus) —",
      description: "Regu belum memiliki komandan khusus",
      badge: "Kosong",
    },
    ...personnelList.map((u) => {
      const isCurrentTeam = teamToEdit && u.team_id === teamToEdit.id;
      return {
        value: u.id,
        label: u.name,
        description: `NIP: ${u.nip} • ${u.position_title || "Anggota"}`,
        badge: isCurrentTeam
          ? "Danru Saat Ini"
          : u.team_id
          ? `Regu ${u.team_id}`
          : "Belum Ada Regu",
      };
    }),
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg("Nama regu operasional wajib diisi.");
      return;
    }

    setLoading(true);
    try {
      let teamId = teamToEdit?.id;
      const selectedDanru = personnelList.find((u) => u.id === Number(danruId));

      const payload = {
        name: name.trim(),
        description: description.trim() || undefined,
      };

      if (teamToEdit) {
        await updateTeam(teamToEdit.id, payload as any);
      } else {
        const res: any = await insertTeam(payload);
        if (res?.data?.id) {
          teamId = res.data.id;
        }
      }

      // Jika Danru dipilih, sinkronisasi penempatan regu & jabatan Danru personil terkait
      if (danruId && Number(danruId) > 0 && teamId) {
        await updateUser(Number(danruId), {
          team_id: teamId,
          position_title: "Danru",
        });
      }

      onSuccess();
      handleClose();
    } catch (err: any) {
      setErrorMsg(err?.message || "Gagal menyimpan regu operasional.");
    } finally {
      setLoading(false);
    }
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
        className={`bg-white rounded-3xl shadow-2xl max-w-xl w-full max-h-[min(94vh,700px)] flex flex-col my-auto border border-slate-100 relative overflow-hidden ${
          isClosing ? "animate-modal-out" : "animate-modal-pop"
        }`}
      >
        {/* Header */}
        <div className="bg-[#0F172A] px-7 py-5 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#FACC15] flex items-center justify-center text-slate-950 font-black shadow-sm">
              <Users className="w-6 h-6 text-slate-950" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                {teamToEdit ? "Edit Regu Operasional" : "Tambah Regu Baru"}
                <span className="text-[10px] bg-[#FACC15] text-slate-950 font-black px-2 py-0.5 rounded-full">
                  Regu Dinas
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Pengaturan nama regu, komandan regu (Danru), dan wilayah patroli dinas
              </p>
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
        <form onSubmit={handleSubmit} className="p-6 sm:p-7 space-y-4.5 overflow-y-auto flex-1 min-h-0 scrollbar-thin">
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-2.5 text-xs text-rose-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* 1. Nama Regu */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">
              Nama Regu Operasional <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: Regu 1, Regu 2, Tim Reaksi Cepat"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 focus:border-amber-400 focus:bg-white rounded-2xl px-4 py-2.5 text-xs font-medium text-slate-900 focus:outline-none transition-all"
            />
          </div>

          {/* 2. Komandan Regu (Danru) / Ketua */}
          <div className="space-y-1.5">
            <SearchableSelect
              label="Komandan Regu (Danru) / Ketua"
              placeholder="Pilih personil sebagai Danru..."
              searchPlaceholder="Cari nama atau NIP personil..."
              value={danruId}
              onChange={(val) => setDanruId(val)}
              options={danruOptions}
            />
            <p className="text-[11px] text-slate-400">
              Personil yang dipilih otomatis ditetapkan sebagai Danru dan ditempatkan pada regu ini.
            </p>
          </div>

          {/* 3. Keterangan / Wilayah Patroli */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">
              Keterangan & Wilayah Penugasan Patroli
            </label>
            <textarea
              rows={3}
              placeholder="Contoh: Wilayah Patroli Jalur Pantura, Pasar Mambo, & Alun-Alun. Siaga piket 5-6 personil."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 focus:border-amber-400 focus:bg-white rounded-2xl px-4 py-2.5 text-xs font-medium text-slate-900 focus:outline-none transition-all resize-none"
            />
          </div>

          {/* Info Card Dinas */}
          <div className="p-3.5 bg-amber-50/70 border border-amber-200/80 rounded-2xl flex items-start gap-3 text-xs text-amber-900">
            <div className="w-8 h-8 rounded-xl bg-[#FACC15] flex items-center justify-center shrink-0 text-slate-950 font-black">
              👑
            </div>
            <div className="space-y-0.5">
              <span className="font-extrabold text-amber-950">Tugas Pokok Danru (Komandan Regu):</span>
              <p className="text-[11px] text-amber-800 leading-relaxed">
                Memimpin apel kesiapan, memandu rute patroli sasaran tilok di aplikasi mobile, serta bertanggung jawab atas keselamatan dan kedisiplinan 5–6 anggota regunya.
              </p>
            </div>
          </div>

          {/* Sticky Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 shrink-0 sticky bottom-0 bg-white/95 backdrop-blur-xs py-2">
            <button
              type="button"
              onClick={handleClose}
              className="px-5 py-2.5 rounded-2xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-all cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="bg-[#0F172A] hover:bg-slate-800 text-[#FACC15] font-black text-xs px-7 py-2.5 rounded-2xl shadow-sm transition-all cursor-pointer disabled:opacity-50"
            >
              {loading ? "Menyimpan..." : teamToEdit ? "Simpan Perubahan" : "Tambah Regu"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
