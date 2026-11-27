"use client";

import React, { useState } from "react";
import { X, Copy, Send, CheckCircle2, Mail, ShieldAlert } from "lucide-react";
import { generateGoogleInviteLink } from "@/lib/supabase/services";

interface ShareInviteModalProps {
  isOpen: boolean;
  onClose: () => void;
  member: {
    id: number;
    name: string;
    email: string;
    nip: string;
    role: string;
    teamName: string;
    phone: string;
  } | null;
}

export default function ShareInviteModal({
  isOpen,
  onClose,
  member,
}: ShareInviteModalProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !member) return null;

  const links = generateGoogleInviteLink(member.email, member.name);

  const handleCopy = () => {
    navigator.clipboard.writeText(links.loginUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto bg-slate-900/60 backdrop-blur-xs animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl max-w-xl w-full max-h-[min(92vh,650px)] flex flex-col my-auto border border-slate-100 animate-scale-up relative overflow-hidden">
        {/* Header (Fixed Top) */}
        <div className="bg-[#0F172A] px-7 py-5 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#FACC15] flex items-center justify-center text-slate-950 font-black shadow-sm">
              <Mail className="w-6 h-6 text-slate-950" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white">Undangan Akses Akun Google</h2>
              <p className="text-xs text-slate-400">Bagikan tautan otorisasi dinas ke petugas via WhatsApp atau salin tautan</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center cursor-pointer transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content (Scrollable Body) */}
        <div className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1 min-h-0 scrollbar-thin">
          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-slate-900">{member.name}</span>
              <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                {member.teamName}
              </span>
            </div>
            <p className="text-xs text-slate-500 font-mono">NIP: {member.nip}</p>
            <p className="text-xs font-semibold text-slate-700 flex items-center gap-1.5 pt-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              Email: <b>{member.email}</b>
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
              Tautan Masuk Google Petugas
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={links.loginUrl}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono text-slate-700 flex-1 select-all"
              />
              <button
                type="button"
                onClick={handleCopy}
                className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  copied
                    ? "bg-emerald-600 text-white"
                    : "bg-[#0F172A] text-white hover:bg-slate-800"
                }`}
              >
                {copied ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? "Tersalin!" : "Salin"}
              </button>
            </div>
          </div>

          <div className="p-3 bg-amber-50/70 border border-amber-200/70 rounded-2xl text-[11px] text-amber-900 leading-relaxed">
            Petugas cukup membuka tautan ini atau membuka aplikasi Satpol PP lalu klik <b>&quot;Masuk dengan Google&quot;</b> menggunakan email di atas.
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <a
              href={links.waLink}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2.5 px-4 rounded-2xl transition-all shadow-sm cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              Kirim ke WhatsApp
            </a>
            <button
              type="button"
              onClick={onClose}
              className="flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold py-2.5 px-4 rounded-2xl transition-all cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
