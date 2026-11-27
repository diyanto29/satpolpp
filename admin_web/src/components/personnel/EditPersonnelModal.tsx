"use client";

import React, { useState, useEffect } from "react";
import { X, User, Phone, ShieldCheck, Trash2, AlertCircle } from "lucide-react";
import { updateUser, deleteUser } from "@/lib/supabase/services";
import SearchableSelect from "@/components/ui/SearchableSelect";

const teamOptions = [
  { value: 1, label: "Regu 1", description: "Pos Pendopo Indramayu & Patroli Wilayah", badge: "Pos Pendopo" },
  { value: 2, label: "Regu 2", description: "Pos Pendopo Indramayu & Patroli Wilayah", badge: "Pos Pendopo" },
  { value: 3, label: "Regu 3", description: "Pos Mako Satpol PP Indramayu", badge: "Pos Mako" },
  { value: 4, label: "Regu 4", description: "Pos Mako Satpol PP Indramayu", badge: "Pos Mako" },
  { value: 5, label: "Regu 5", description: "Siaga Khusus Trantibum & Operasi", badge: "Siaga Mako" },
  { value: 6, label: "Regu 6", description: "Siaga Khusus Trantibum & Operasi", badge: "Siaga Mako" },
  { value: 7, label: "Regu 7", description: "Patroli Wilayah Kota & Titik Rawan", badge: "Patroli Kota" },
  { value: 8, label: "Regu 8", description: "Patroli Wilayah Kota & Titik Rawan", badge: "Patroli Kota" },
];

const positionOptions = [
  { value: "Anggota Patroli", label: "Anggota Patroli", description: "Penugasan mobile patroli wilayah / tilok lapangan", badge: "Lapangan" },
  { value: "Danru (Komandan Regu)", label: "Danru (Komandan Regu)", description: "Memimpin regu operasional & verifikasi dinas", badge: "Pimpinan Regu" },
  { value: "Anggota Siaga Pos", label: "Anggota Siaga Pos", description: "Piket penjagaan posko (Pendopo / Mako)", badge: "Posko" },
  { value: "Operator Komando Mako", label: "Operator Komando Mako", description: "Admin web monitoring, roster, dan verifikasi laporan", badge: "Admin Web" },
  { value: "Kasatpol PP", label: "Kasatpol PP", description: "Kepala Satuan Polisi Pamong Praja", badge: "Pimpinan" },
];

interface EditPersonnelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  member: {
    id: number;
    name: string;
    nip: string;
    email: string;
    phone: string;
    teamId: number;
    roleTitle: string;
    role: string;
    isActive?: boolean;
  } | null;
}

export default function EditPersonnelModal({
  isOpen,
  onClose,
  onSuccess,
  member,
}: EditPersonnelModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    nip: "",
    phone: "",
    team_id: 1,
    position_title: "Anggota Patroli",
    role: "anggota" as "anggota" | "admin" | "pimpinan",
  });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (member) {
      setFormData({
        name: member.name || "",
        nip: member.nip || "",
        phone: member.phone || "",
        team_id: member.teamId || 1,
        position_title: member.roleTitle || "Anggota Patroli",
        role: (member.role as any) || "anggota",
      });
      setConfirmDelete(false);
      setErrorMsg(null);
    }
  }, [member]);

  if (!isOpen || !member) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setErrorMsg("Nama personil wajib diisi.");
      return;
    }

    setLoading(true);
    try {
      const { error } = await updateUser(member.id, {
        name: formData.name,
        nip: formData.nip,
        phone: formData.phone,
        team_id: Number(formData.team_id),
        position_title: formData.position_title,
        role: formData.role,
      });

      if (error) {
        setErrorMsg(error.message || "Gagal memperbarui data personil.");
        setLoading(false);
        return;
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || "Terjadi kesalahan sistem.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    setLoading(true);
    try {
      const { error } = await deleteUser(member.id);
      if (error) {
        setErrorMsg(error.message || "Gagal menghapus personil.");
        setLoading(false);
        return;
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || "Terjadi kesalahan saat menghapus.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto bg-slate-900/60 backdrop-blur-xs animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[min(94vh,850px)] flex flex-col my-auto border border-slate-100 animate-scale-up relative">
        {/* Header (Fixed Top) */}
        <div className="bg-[#0F172A] px-7 py-5 text-white flex items-center justify-between shrink-0 rounded-t-3xl">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#FACC15] flex items-center justify-center text-slate-950 font-black shadow-sm">
              <User className="w-6 h-6 text-slate-950" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white">Edit Data & Penempatan Regu</h2>
              <p className="text-xs text-slate-400">Perbarui penempatan regu dan profil dinas anggota</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center cursor-pointer transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body (Scrollable Body) */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-7 space-y-4.5 overflow-y-auto flex-1 min-h-0 scrollbar-thin">
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-2.5 text-xs text-rose-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Email Akun Google (Read-only) */}
          <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-2xl flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Akun Google Terdaftar
              </span>
              <span className="text-xs font-bold text-slate-900 font-mono">
                {member.email}
              </span>
            </div>
            <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              Google Auth Terhubung
            </span>
          </div>

          {/* Nama & NIP */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Nama Lengkap</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 focus:border-amber-400 focus:bg-white rounded-2xl px-4 py-2.5 text-xs font-medium text-slate-900 focus:outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">NIP / No. Anggota</label>
              <input
                type="text"
                required
                value={formData.nip}
                onChange={(e) => setFormData({ ...formData, nip: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 focus:border-amber-400 focus:bg-white rounded-2xl px-4 py-2.5 text-xs font-medium text-slate-900 focus:outline-none"
              />
            </div>
          </div>

          {/* No. WhatsApp & Penempatan Regu */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">No. WhatsApp</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 focus:border-amber-400 focus:bg-white rounded-2xl px-4 py-2.5 text-xs font-medium text-slate-900 focus:outline-none"
              />
            </div>
            {/* Dropdown Search: Pindah / Tetapkan Regu */}
            <SearchableSelect
              label="Pindah / Tetapkan Regu"
              required
              searchPlaceholder="Cari regu dinas..."
              value={formData.team_id}
              onChange={(val) => setFormData({ ...formData, team_id: Number(val) })}
              options={teamOptions}
            />
          </div>

          {/* Dropdown Search: Jabatan */}
          <SearchableSelect
            label="Jabatan / Penugasan Khusus"
            required
            searchPlaceholder="Cari jabatan anggota..."
            value={formData.position_title}
            onChange={(val) => {
              let roleType: "anggota" | "admin" | "pimpinan" = "anggota";
              if (val === "Komandan Mako" || val === "Operator Komando Mako") roleType = "admin";
              if (val === "Kasatpol PP") roleType = "pimpinan";
              setFormData({ ...formData, position_title: String(val), role: roleType });
            }}
            options={positionOptions}
          />

          {/* Konfirmasi Hapus Anggota */}
          {confirmDelete ? (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl space-y-2">
              <p className="text-xs font-bold text-rose-800">
                Apakah Anda yakin ingin menghapus personil ini dari sistem?
              </p>
              <p className="text-[11px] text-rose-600">
                Akses login Google personil akan dicabut dan histori data diarsipkan.
              </p>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={loading}
                  className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all cursor-pointer"
                >
                  Ya, Hapus Personil
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-4 py-2 rounded-xl transition-all cursor-pointer"
                >
                  Batal
                </button>
              </div>
            </div>
          ) : null}

          {/* Action Buttons (Sticky Bottom) */}
          <div className="flex items-center justify-between pt-3 border-t border-slate-100 shrink-0 sticky bottom-0 bg-white/95 backdrop-blur-xs py-2">
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="text-xs font-bold text-rose-600 hover:text-rose-700 flex items-center gap-1.5 p-2 rounded-xl hover:bg-rose-50 transition-all cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> Hapus Personil
              </button>
            ) : <div />}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-2xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-all cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={loading}
                className="bg-[#0F172A] hover:bg-slate-800 text-[#FACC15] font-black text-xs px-6 py-2.5 rounded-2xl shadow-sm transition-all cursor-pointer disabled:opacity-50"
              >
                {loading ? "Menyimpan..." : "Simpan Perubahan"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
