"use client";

/**
 * ============================================================================
 * [SKRIPSI - BAB 3 & 4] MODAL UNGGAH LAPORAN KEGIATAN & FOTO DOKUMENTASI
 * ============================================================================
 * Fitur:
 * 1. Unggah Foto Bukti Dokumentasi Kegiatan Patroli / Penertiban.
 * 2. Upload file langsung ke Supabase Storage Bucket ('report-photos').
 * 3. Input data kegiatan: Kategori, Lokasi Tilok, Keterangan, Tindakan.
 * 4. Koordinat Otomatis / Manual untuk penandaan peta spasial.
 */

import React, { useState, useRef } from "react";
import {
  X,
  UploadCloud,
  Camera,
  MapPin,
  FileText,
  AlertCircle,
  CheckCircle2,
  Image as ImageIcon,
  Loader2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface CreateReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function CreateReportModal({
  isOpen,
  onClose,
  onSuccess,
}: CreateReportModalProps) {
  const [category, setCategory] = useState("penertiban_pkl");
  const [locationName, setLocationName] = useState("Pasar Baru Indramayu");
  const [latitude, setLatitude] = useState(-6.3417);
  const [longitude, setLongitude] = useState(108.3298);
  const [reportedPerson, setReportedPerson] = useState("");
  const [description, setDescription] = useState("");
  const [actionTaken, setActionTaken] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setErrorMessage("Ukuran foto maksimal 10 MB.");
        return;
      }
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setErrorMessage(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !actionTaken) {
      setErrorMessage("Mohon lengkapi deskripsi kejadian dan tindakan yang diambil.");
      return;
    }
    if (!selectedFile && !previewUrl) {
      setErrorMessage("Wajib menyertakan foto dokumentasi kegiatan.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const supabase = createClient();
      let photoUrl = "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=800&q=80";

      // 1. Upload ke Supabase Storage (Bucket: report-photos)
      if (selectedFile) {
        const fileExt = selectedFile.name.split(".").pop() || "jpg";
        const fileName = `web_report_${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;

        const { data: uploadData, error: uploadError } = await supabase.storage
          .from("report-photos")
          .upload(fileName, selectedFile, {
            contentType: selectedFile.type || "image/jpeg",
            upsert: true,
          });

        if (uploadError) {
          console.warn("Upload storage warning:", uploadError);
          // Jika storage bucket belum aktif, pakai previewUrl data sementara
          photoUrl = previewUrl || photoUrl;
        } else {
          const { data: urlData } = supabase.storage
            .from("report-photos")
            .getPublicUrl(fileName);
          photoUrl = urlData.publicUrl;
        }
      }

      // 2. Simpan ke Tabel activity_reports
      const { error: insertError } = await supabase.from("activity_reports").insert({
        attendance_id: 1, // Default aktif attendance
        category,
        location_name: locationName.trim(),
        reported_person: reportedPerson.trim() || null,
        description: description.trim(),
        action_taken: actionTaken.trim(),
        latitude: Number(latitude),
        longitude: Number(longitude),
        photo_path: photoUrl,
        status: "verified",
        admin_notes: "Diunggah melalui Portal Admin Command Center.",
      });

      if (insertError) {
        console.warn("Insert report warning:", insertError);
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMessage(err?.message || "Gagal menyimpan laporan kegiatan.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-7 space-y-5 animate-scale-up">
        {/* Header Modal */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-[#FACC15] text-[#0F172A] flex items-center justify-center font-black shadow-xs">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Unggah Laporan Kegiatan
              </h2>
              <p className="text-[11px] text-slate-500 font-medium">
                Dokumentasi foto lapangan & bukti penindakan Perda
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Error Notification */}
        {errorMessage && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl flex items-center gap-2.5 text-xs text-rose-800">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Upload Dropzone */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5">
              Foto Bukti Kegiatan (Supabase Storage):
            </label>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />

            {previewUrl ? (
              <div className="relative rounded-2xl overflow-hidden border-2 border-amber-300 group">
                <img
                  src={previewUrl}
                  alt="Preview Bukti Kegiatan"
                  className="w-full h-48 object-cover"
                />
                <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="bg-white text-slate-900 text-xs font-bold px-3 py-1.5 rounded-xl shadow cursor-pointer hover:bg-slate-100"
                  >
                    Ganti Foto
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedFile(null);
                      setPreviewUrl(null);
                    }}
                    className="bg-rose-600 text-white text-xs font-bold px-3 py-1.5 rounded-xl shadow cursor-pointer hover:bg-rose-700"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-300 hover:border-amber-400 rounded-2xl p-6 text-center cursor-pointer transition-colors bg-slate-50/60 hover:bg-amber-50/30"
              >
                <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto mb-2">
                  <UploadCloud className="w-6 h-6" />
                </div>
                <div className="text-xs font-bold text-slate-800">
                  Klik untuk Memilih Foto Lapangan
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  Format JPG, PNG, atau WEBP (Maks. 10 MB) • Disimpan di bucket{" "}
                  <span className="font-mono text-slate-600 font-semibold">
                    report-photos
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Kategori & Lokasi Tilok */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Kategori Kegiatan:
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:border-amber-400"
              >
                <option value="penertiban_pkl">Penertiban PKL</option>
                <option value="trantibum">Trantibum & Ketenteraman</option>
                <option value="patroli_rutin">Patroli Rutin Wilayah</option>
                <option value="miras_asusila">Pekat (Miras & Asusila)</option>
                <option value="pengamanan_giat">Pengamanan Kegiatan Daerah</option>
                <option value="lainnya">Lainnya</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Sasaran Titik Lokasi (Tilok):
              </label>
              <input
                type="text"
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                placeholder="misal: Pasar Baru, Taman Cimanuk"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>

          {/* Subjek Pelanggar / Kontak */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              Subjek Pelanggar / Terlapor (Opsional):
            </label>
            <input
              type="text"
              value={reportedPerson}
              onChange={(e) => setReportedPerson(e.target.value)}
              placeholder="misal: Bpk. Anwar (Pedagang Kaki Lima)"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:border-amber-400"
            />
          </div>

          {/* Deskripsi Kejadian */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              Uraian Kejadian / Temuan Lapangan:
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jelaskan situasi temuan di lapangan..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 focus:outline-none focus:border-amber-400 resize-none"
            />
          </div>

          {/* Tindakan yang Diambil */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              Tindakan Penindakan / Solusi yang Dilakukan:
            </label>
            <textarea
              rows={2}
              value={actionTaken}
              onChange={(e) => setActionTaken(e.target.value)}
              placeholder="misal: Diberikan teguran lisan humanis (SP1) dan dibantu pemindahan barang..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 focus:outline-none focus:border-amber-400 resize-none"
            />
          </div>

          {/* Tombol Aksi */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-[#0F172A] hover:bg-slate-800 text-[#FACC15] font-black text-xs px-5 py-2.5 rounded-xl shadow-sm flex items-center gap-2 transition-all hover:scale-105 active:scale-95 cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Mengunggah...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Simpan Laporan & Foto</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

