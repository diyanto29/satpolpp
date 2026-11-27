"use client";

/**
 * ============================================================================
 * [SKRIPSI - BAB 3 & 4] PORTAL LOGIN ADMINISTRATOR SATPOL PP INDRAMAYU
 * ============================================================================
 * Mengimplementasikan:
 * 1. Google OAuth 2.0 Single Sign-On (GCP -> Supabase Auth)
 * 2. Mode Akses Demo Instan (Pengujian Skripsi & Sidang)
 * 3. Proteksi Sesi & Pengalihan Otomatis ke Dashboard
 * Sesuai arahan: Form Email & Password dihapus, difokuskan pada Google SSO resmi.
 */

import React, { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  Shield,
  AlertCircle,
  Sparkles,
  ArrowRight,
  Info,
  ChevronDown,
  ChevronUp,
  KeyRound,
  CheckCircle2,
} from "lucide-react";

export default function LoginPage() {
  const { signInWithGoogle, signInDemoAdmin, isLoading } = useAuth();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showGcpGuide, setShowGcpGuide] = useState(false);

  // 1. Handle Login via Google OAuth (GCP)
  const handleGoogleLogin = async () => {
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const { error } = await signInWithGoogle();
      if (error) {
        setErrorMessage(
          "Gagal menghubungkan ke Google OAuth. Pastikan Client ID GCP telah diaktifkan di Supabase Auth Provider."
        );
      }
    } catch (err: any) {
      setErrorMessage(err?.message || "Terjadi kesalahan saat memproses login Google.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // 2. Handle Akses Demo Instan
  const handleDemoAccess = () => {
    document.cookie = "satpolpp_auth=demo_active; path=/; max-age=86400;";
    try {
      localStorage.setItem(
        "satpolpp_demo_session",
        JSON.stringify({
          id: "master-admin-01",
          name: "Super Administrator Satpol PP",
          email: "satpolpp883@gmail.com",
          avatarUrl: "",
          role: "admin",
          nip: "19850315 200902 1 001",
        })
      );
    } catch (e) {
      // ignore
    }
    signInDemoAdmin();
    window.location.href = "/";
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col justify-center items-center p-4 sm:p-6 relative overflow-hidden">
      {/* Background Decorative Rings */}
      <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-[#FACC15]/10 blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-blue-500/5 blur-3xl pointer-events-none"></div>

      <div className="max-w-md w-full space-y-6 relative z-10 animate-fade-in">
        {/* Header Identitas Instansi */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-[#0F172A] text-[#FACC15] shadow-lg border-2 border-[#FACC15]/40 mb-1 animate-scale-up">
            <Shield className="w-8 h-8 stroke-[2.5]" />
          </div>

          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Sistem Pemantauan Satpol PP
          </h1>
          <p className="text-xs font-bold text-slate-500">
            Pemerintah Kabupaten Indramayu • Markas Komando
          </p>

          <div className="inline-block pt-1">
            <span className="text-[10px] font-black uppercase tracking-wider bg-[#FACC15] text-[#0F172A] px-3 py-1 rounded-full shadow-xs">
              Portal Akses Terproteksi (Google SSO)
            </span>
          </div>
        </div>

        {/* Card Utama Login */}
        <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-6 sm:p-8 space-y-6">
          {/* Notifikasi Error jika Ada */}
          {errorMessage && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-3 text-xs text-rose-800 animate-shake">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <span className="font-bold">Gagal Masuk: </span>
                <span>{errorMessage}</span>
              </div>
            </div>
          )}

          {/* Kotak Pengumuman Akun Master */}
          <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
              <KeyRound className="w-4 h-4" />
            </div>
            <div className="text-left">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Akun Master Administrator:
              </div>
              <div className="text-xs font-black text-slate-900 font-mono">
                satpolpp883@gmail.com
              </div>
            </div>
          </div>

          {/* Tombol Utama: Google Sign-In (Official SVG 4-Color) */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={isSubmitting}
              className="w-full bg-white hover:bg-slate-50 text-slate-800 font-extrabold text-xs py-4 px-4 rounded-2xl border-2 border-slate-200 shadow-sm flex items-center justify-center gap-3 transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer disabled:opacity-50"
            >
              {/* Google 4-Color Icon */}
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span className="text-sm font-bold">
                {isSubmitting ? "Menghubungkan ke Google..." : "Masuk dengan Akun Google"}
              </span>
            </button>
            <p className="text-[11px] text-slate-400 text-center leading-relaxed">
              Login otomatis menggunakan Akun Google resmi Satpol PP Indramayu (<span className="text-slate-600 font-semibold">satpolpp883@gmail.com</span>).
            </p>
          </div>

          {/* Divider */}
          <div className="relative flex items-center justify-center">
            <div className="border-t border-slate-200 w-full"></div>
            <span className="bg-white px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider relative">
              atau mode pengujian lokal
            </span>
          </div>

          {/* Akses Cepat Mode Demo untuk Presentasi & Pengujian Skripsi */}
          <div className="p-4 bg-amber-50/90 rounded-2xl border border-amber-200/80 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-amber-950 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-600" />
                Mode Pengujian Instan (Demo Skripsi)
              </span>
              <span className="text-[9px] bg-white text-amber-900 font-extrabold px-2 py-0.5 rounded-full border border-amber-200">
                Akses Langsung
              </span>
            </div>
            <p className="text-[11px] text-amber-800 leading-tight">
              Gunakan mode ini untuk menguji dan mendemokan seluruh dashboard sebagai <span className="font-bold">Administrator (satpolpp883@gmail.com)</span> secara instan.
            </p>
            <button
              type="button"
              onClick={handleDemoAccess}
              className="w-full bg-[#0F172A] hover:bg-slate-800 text-[#FACC15] font-black text-xs py-3 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm hover:scale-[1.01] active:scale-[0.99]"
            >
              <span>Masuk sebagai Master Admin (satpolpp883)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Bantuan & Panduan Konfigurasi GCP */}
          <div className="pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setShowGcpGuide(!showGcpGuide)}
              className="w-full flex items-center justify-between text-left text-xs text-slate-500 hover:text-slate-800 py-1 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-1.5 font-bold">
                <Info className="w-3.5 h-3.5 text-blue-500" />
                Panduan Google Cloud Platform (GCP)
              </span>
              {showGcpGuide ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>

            {showGcpGuide && (
              <div className="mt-3 p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 text-[11px] text-slate-600 animate-fade-in">
                <p className="font-bold text-slate-800">
                  Cara Mengaktifkan Google Sign-In:
                </p>
                <ol className="list-decimal pl-4 space-y-1.5 leading-relaxed text-[10px]">
                  <li>
                    Buka <span className="font-semibold text-slate-800">Google Cloud Console</span> &gt; APIs & Services &gt; Credentials.
                  </li>
                  <li>
                    Buat <span className="font-semibold text-slate-800">OAuth Client ID (Web Application)</span>.
                  </li>
                  <li>
                    Masukkan Authorized Redirect URI:
                    <div className="bg-white p-1.5 rounded-lg border border-slate-200 font-mono text-[9px] text-blue-600 my-1 break-all select-all">
                      https://coilrfxnqchggypkxryz.supabase.co/auth/v1/callback
                    </div>
                  </li>
                  <li>
                    Salin Client ID & Secret ke <span className="font-semibold text-slate-800">Supabase Dashboard</span> &gt; Authentication &gt; Providers &gt; Google.
                  </li>
                </ol>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-[11px] text-slate-400">
          Sistem Informasi Pemantauan Penjagaan dan Patroli &copy; 2026 Satpol PP Indramayu
        </div>
      </div>
    </div>
  );
}
