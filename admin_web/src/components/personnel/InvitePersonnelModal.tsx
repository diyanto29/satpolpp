"use client";

import React, { useState } from "react";
import { X, Mail, ShieldCheck, User, Phone, CheckCircle2, Copy, Send, AlertCircle, Sparkles } from "lucide-react";
import { inviteUser, generateGoogleInviteLink } from "@/lib/supabase/services";
import SearchableSelect from "@/components/ui/SearchableSelect";

interface InvitePersonnelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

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

export default function InvitePersonnelModal({
  isOpen,
  onClose,
  onSuccess,
}: InvitePersonnelModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    nip: "",
    email: "",
    phone: "",
    team_id: 1,
    role: "anggota" as "anggota" | "admin" | "pimpinan",
    position_title: "Anggota Patroli",
  });

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [inviteSuccess, setInviteSuccess] = useState<{
    name: string;
    email: string;
    loginUrl: string;
    waLink: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleEmailChange = (val: string) => {
    setFormData((prev) => ({ ...prev, email: val }));
  };

  const handleApplyGmailDomain = () => {
    if (!formData.email.includes("@")) {
      setFormData((prev) => ({ ...prev, email: `${prev.email.trim()}@gmail.com` }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    // Validasi form
    if (!formData.name.trim()) {
      setErrorMsg("Nama personil wajib diisi.");
      return;
    }
    if (!formData.nip.trim() || formData.nip.length < 8) {
      setErrorMsg("NIP / Nomor registrasi anggota minimal 8 digit.");
      return;
    }
    if (!formData.email.trim() || !formData.email.includes("@")) {
      setErrorMsg("Alamat email Gmail wajib diisi dengan benar.");
      return;
    }
    if (!formData.phone.trim()) {
      setErrorMsg("Nomor WhatsApp wajib diisi untuk koordinasi dinas.");
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await inviteUser({
        name: formData.name,
        nip: formData.nip,
        email: formData.email,
        phone: formData.phone,
        team_id: Number(formData.team_id),
        role: formData.role,
        position_title: formData.position_title,
        invite_status: "invited",
        is_active: true,
      });

      if (error && error.code === "23505") {
        setErrorMsg("NIP atau Email ini sudah terdaftar di sistem.");
        setLoading(false);
        return;
      }

      if (error && !data) {
        setErrorMsg(error.message || "Gagal mengundang petugas. Silakan coba lagi.");
        setLoading(false);
        return;
      }

      // Generate link undangan Google
      const links = generateGoogleInviteLink(formData.email, formData.name);
      setInviteSuccess({
        name: formData.name,
        email: formData.email,
        loginUrl: links.loginUrl,
        waLink: links.waLink,
      });
      onSuccess();
    } catch (err: any) {
      setErrorMsg(err?.message || "Terjadi kesalahan sistem saat mengundang.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopyLink = () => {
    if (!inviteSuccess) return;
    navigator.clipboard.writeText(inviteSuccess.loginUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleResetAndClose = () => {
    setFormData({
      name: "",
      nip: "",
      email: "",
      phone: "",
      team_id: 1,
      role: "anggota",
      position_title: "Anggota Patroli",
    });
    setInviteSuccess(null);
    setErrorMsg(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto bg-slate-900/60 backdrop-blur-xs animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[min(94vh,850px)] flex flex-col my-auto border border-slate-100 animate-scale-up relative">
        {/* Header Modal (Fixed Top) */}
        <div className="bg-[#0F172A] px-7 py-5 text-white flex items-center justify-between relative overflow-hidden shrink-0 rounded-t-3xl">
          <div className="absolute top-0 right-0 w-48 h-48 bg-[#FACC15]/10 rounded-full blur-2xl pointer-events-none"></div>

          <div className="flex items-center gap-3 relative z-10">
            <div className="w-10 h-10 rounded-2xl bg-[#FACC15] flex items-center justify-center text-slate-950 font-black shadow-md shadow-amber-500/20">
              <Mail className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <h2 className="text-base font-extrabold tracking-tight text-white flex items-center gap-2">
                Undang Personil Satpol PP
                <span className="text-[10px] bg-[#FACC15] text-slate-950 font-black px-2 py-0.5 rounded-full">
                  Google Auth
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Otorisasi akses aplikasi dinas berbasis Google Gmail (Tanpa Password)
              </p>
            </div>
          </div>

          <button
            onClick={handleResetAndClose}
            className="w-8 h-8 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Jika Berhasil Diundang: Tampilkan Layar Sukses & Salin Tautan */}
        {inviteSuccess ? (
          <div className="p-6 space-y-5 text-center overflow-y-auto flex-1 min-h-0">
            <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto text-emerald-600 border border-emerald-100">
              <CheckCircle2 className="w-8 h-8 text-emerald-600" />
            </div>

            <div className="space-y-1">
              <h3 className="text-lg font-extrabold text-slate-900">
                Undangan Dinas Berhasil Dibuat!
              </h3>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                Personil <b>{inviteSuccess.name}</b> telah terdaftar di database. Petugas dapat login langsung via Google menggunakan email:
              </p>
              <div className="inline-block bg-amber-50 border border-amber-200 text-amber-900 px-3 py-1 rounded-full text-xs font-bold mt-2">
                📧 {inviteSuccess.email}
              </div>
            </div>

            {/* Kotak Link Aktivasi */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-left space-y-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Tautan Masuk Google Petugas
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={inviteSuccess.loginUrl}
                  className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono text-slate-700 flex-1 select-all"
                />
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    copied
                      ? "bg-emerald-600 text-white"
                      : "bg-[#0F172A] text-white hover:bg-slate-800"
                  }`}
                >
                  <Copy className="w-3.5 h-3.5" />
                  {copied ? "Tersalin!" : "Salin"}
                </button>
              </div>
            </div>

            {/* Aksi Berbagi */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <a
                href={inviteSuccess.waLink}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-3 px-4 rounded-2xl transition-all shadow-sm cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                Kirim via WhatsApp
              </a>
              <button
                type="button"
                onClick={handleResetAndClose}
                className="flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold py-3 px-4 rounded-2xl transition-all cursor-pointer"
              >
                Selesai & Tutup
              </button>
            </div>
          </div>
        ) : (
          /* Form Input Undangan (Scrollable Body) */
          <form onSubmit={handleSubmit} className="p-6 sm:p-7 space-y-4.5 overflow-y-auto flex-1 min-h-0 scrollbar-thin">
            {errorMsg && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-2.5 text-xs text-rose-700 animate-shake">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Info Pola Login Google */}
            <div className="p-3.5 bg-amber-50/80 border border-amber-200/80 rounded-2xl flex items-start gap-3 text-xs text-amber-900">
              <div className="w-7 h-7 rounded-xl bg-amber-200 flex items-center justify-center shrink-0 text-amber-800 font-black">
                G
              </div>
              <div className="space-y-0.5">
                <p className="font-bold">Login Khusus Akun Google (Gmail)</p>
                <p className="text-[11px] text-amber-800/80 leading-relaxed">
                  Petugas login ke aplikasi tanpa password, cukup klik tombol <b>&quot;Masuk dengan Google&quot;</b> menggunakan email Gmail yang Anda daftarkan di sini.
                </p>
              </div>
            </div>

            {/* Email Gmail Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                <span>Email Akun Google (Gmail) Anggota <span className="text-rose-500">*</span></span>
                {!formData.email.includes("@") && formData.email.length > 2 && (
                  <button
                    type="button"
                    onClick={handleApplyGmailDomain}
                    className="text-[11px] font-bold text-amber-600 hover:text-amber-700 flex items-center gap-1 cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3" /> Tambah @gmail.com
                  </button>
                )}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  placeholder="contoh: anggota.satpolpp@gmail.com"
                  value={formData.email}
                  onChange={(e) => handleEmailChange(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-amber-400 focus:bg-white rounded-2xl pl-10 pr-4 py-2.5 text-xs font-medium text-slate-900 focus:outline-none transition-all"
                />
              </div>
            </div>

            {/* Nama Lengkap & NIP */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Nama Lengkap & Gelar <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="Briptu Agus Santoso, S.AP"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-amber-400 focus:bg-white rounded-2xl pl-10 pr-4 py-2.5 text-xs font-medium text-slate-900 focus:outline-none transition-all"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  NIP / No. Anggota <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <ShieldCheck className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="199202022016021002"
                    value={formData.nip}
                    onChange={(e) => setFormData({ ...formData, nip: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-amber-400 focus:bg-white rounded-2xl pl-10 pr-4 py-2.5 text-xs font-medium text-slate-900 focus:outline-none transition-all"
                  />
                </div>
              </div>
            </div>

            {/* No WhatsApp & Penempatan Regu */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  No. WhatsApp (Aktif) <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="tel"
                    required
                    placeholder="081234567890"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-amber-400 focus:bg-white rounded-2xl pl-10 pr-4 py-2.5 text-xs font-medium text-slate-900 focus:outline-none transition-all"
                  />
                </div>
              </div>

              {/* Dropdown Search: Penempatan Regu */}
              <SearchableSelect
                label="Penempatan Regu Operasional"
                required
                searchPlaceholder="Cari nama regu atau posko..."
                value={formData.team_id}
                onChange={(val) => setFormData({ ...formData, team_id: Number(val) })}
                options={teamOptions}
              />
            </div>

            {/* Dropdown Search: Jabatan / Posisi Tugas */}
            <SearchableSelect
              label="Jabatan / Penugasan Khusus"
              required
              searchPlaceholder="Cari jabatan (Danru, Patroli, Posko, dsb)..."
              value={formData.position_title}
              onChange={(val) => {
                let roleType: "anggota" | "admin" | "pimpinan" = "anggota";
                if (val === "Komandan Mako" || val === "Operator Komando Mako") roleType = "admin";
                if (val === "Kasatpol PP") roleType = "pimpinan";
                setFormData({ ...formData, position_title: String(val), role: roleType });
              }}
              options={positionOptions}
            />

            {/* Tombol Aksi (Sticky Bottom) */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 shrink-0 sticky bottom-0 bg-white/95 backdrop-blur-xs py-2">
              <button
                type="button"
                onClick={handleResetAndClose}
                className="px-5 py-2.5 rounded-2xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-all cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={loading}
                className="bg-[#FACC15] hover:bg-amber-400 text-slate-950 font-black text-xs px-6 py-2.5 rounded-2xl shadow-sm hover:shadow-md transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                    <span>Mendaftarkan...</span>
                  </>
                ) : (
                  <>
                    <Mail className="w-3.5 h-3.5" />
                    <span>Kirim Undangan Gmail</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
