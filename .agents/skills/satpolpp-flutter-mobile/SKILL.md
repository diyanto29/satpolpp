---
name: satpolpp-flutter-mobile
description: Panduan standar arsitektur dan pengembangan aplikasi mobile Flutter Satpol PP (Riverpod, Supabase Flutter, Foreground GPS Service, Geofencing Check-in Posko, Kamera In-App Watermark Geotagging, Tombol Darurat SOS, dan Anti-Fake GPS).
---

# Satpol PP Flutter Mobile Architecture & Standards Guide

Dokumen skill ini adalah referensi pengembangan aplikasi **Mobile Android Satpol PP** bagi anggota lapangan yang bertugas piket di Pos Pendopo, Pos Mako, maupun kegiatan patroli wilayah.

---

## 1. Arsitektur Teknologi & State Management

- **Framework**: Flutter 3 (Dart)
- **Design System**: Mengikuti `satpolpp-design-system` (Style "Shipora Fleet & Patrol" — Canvas `#F8F9FA`, kartu putih `radiusCard: 20`, signature Yellow Pill CTA `#FACC15` dengan teks `#0F172A`, Google Fonts Inter).
- **State Management**: `flutter_riverpod` + `hooks_riverpod` (Modern, testable, reactive)
- **Routing**: `go_router`
- **Backend & Auth**: `supabase_flutter: ^2.12.2`
- **Background Location**: Android Foreground Service dengan notifikasi aktif berlabel *"Satpol PP: Sedang Berdinas Piket (GPS Aktif)"*
- **Kamera Langsung**: `image_picker` (ImageSource.camera) dengan watermark stempel koordinat
- **Deteksi Fake GPS**: Deteksi `isMocked` dari geolokasi untuk menolak kecurangan presensi/laporan

---

## 2. Siklus Hidup Dinas & Kebijakan Privasi GPS

```text
[Buka Aplikasi]
       │
       ▼
[Cek Jadwal Shift Hari Ini via Supabase]
       ├── Tidak Ada Jadwal ──► Tampilkan: "Status Libur / Cadangan" (GPS MATI)
       └── Ada Jadwal (Pagi/Malam)
              │
              ▼
       [Validasi Geofencing Posko] (Haversine / PostGIS ST_DWithin <= 150m)
              ├── Di Luar Posko ──► Presensi Ditolak
              └── Di Dalam Posko
                     │
                     ▼
              [Check-in Berhasil] ──► NYALAKAN Android Foreground GPS Service
                     │
                     ▼
              [Mode Piket / Patroli Aktif]
                     ├── Kirim Lat-Long tiap 1-2 menit ke `location_logs`
                     ├── Form Laporan Lapangan (Kamera Langsung + Geotag)
                     └── Tombol Darurat SOS
                     │
                     ▼
              [Check-out Dinas / Shift Usai] ──► MATIKAN Foreground GPS Service
```

---

## 3. Aturan Desain Lapangan Bebas "AI Slop"

1. **Target Sentuh Besar (Fitts's Law):**
   - Di lapangan, personil sering menggunakan sarung tangan atau dalam kondisi bergerak.
   - Tombol utama (*Mulai Dinas*, *Ambil Laporan*, *Kirim*) memiliki tinggi minimal **52–56dp** dan target sentuh tidak boleh kurang dari 48x48dp.
2. **Kamera In-App Langsung (Tanpa Akses Galeri):**
   - Form laporan penindakan **hanya mengizinkan pengambilan foto langsung via kamera**.
   - Dilarang menyediakan tombol upload dari galeri guna mencegah manipulasi foto masa lalu.
   - Foto otomatis di-overlay teks watermark: `NIP - Nama - Tanggal Jam - Lat, Lng`.
3. **Tombol SOS Siaga Satu Sentuhan:**
   - Tombol darurat berwarna merah menyala dengan konfirmasi cepat (tahan 2 detik dengan haptik getar) untuk mencegah kepencet tidak sengaja.
4. **Haptic Feedback:**
   - Gunakan `HapticFeedback.heavyImpact()` saat check-in sukses dan saat tombol SOS dipicu.
