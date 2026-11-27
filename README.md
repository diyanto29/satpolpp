# Sistem Pemantauan Penjagaan & Laporan Kegiatan Satpol PP Berbasis Android dan Web

Repositori resmi untuk sistem tugas skripsi:
**"Sistem Pemantauan Penjagaan dan Laporan Kegiatan Berbasis Android dan Website pada Satuan Polisi Pamong Praja (Satpol PP) Kabupaten Indramayu"**

---

## 🏛️ Arsitektur & Modul Sistem

Sistem terdiri dari 3 modul utama yang saling terintegrasi secara realtime:

1. **Web Administrator Command Center (`/admin_web`)**
   - **Framework:** Next.js 16 (App Router) + React 19 + Tailwind CSS
   - **Peta Interaktif:** Leaflet.js + OpenStreetMap (Live monitoring personil dinas, rute polyline tilok patroli)
   - **State & Realtime:** Supabase Realtime CDC (Change Data Capture)
   - **Fitur Utama:** Dashboard pemantauan posko, manajemen jadwal roster 8 regu, verifikasi laporan lapangan berwatermark, rekap SPJ dinas (ekspor PDF jsPDF & XLSX).

2. **Mobile Android Personil Lapangan (`/mobile_app`)**
   - **Framework:** Flutter 3 + Dart
   - **State Management:** Flutter Riverpod
   - **Background Location:** Android Foreground Service (pelacakan GPS aman hemat daya selama shift aktif)
   - **Geofencing Presensi:** Validasi radius posko dinas (Pendopo & Mako) dengan batas toleransi 150m
   - **Fitur Utama:** Kamera in-app dengan auto-watermark geotagging (koordinat, waktu, dan nama tilok), tombol darurat SOS panic button, slip rekapitulasi kehadiran digital, dan proteksi anti-mock / anti-fake GPS.

3. **Backend & Basis Data (`/supabase`)**
   - **Database:** PostgreSQL 15 + PostGIS Spatial Extensions
   - **Fungsi Spasial:** `ST_DWithin` untuk validasi geofencing instan di level database
   - **Security:** Row Level Security (RLS) terisolasi per peran (Admin vs Personil)
   - **Storage:** Supabase Storage Bucket (`report-photos`) untuk bukti giat penindakan.

---

## 📁 Berkas Perancangan & Dokumentasi Skripsi

1. **[PRD_SISTEM_PEMANTAUAN_SATPOLPP.md](PRD_SISTEM_PEMANTAUAN_SATPOLPP.md)**
   - Latar belakang operasional Satpol PP (8 regu, 2 posko utama: Pendopo & Mako, shift pagi & malam).
   - Diagram UML lengkap (Use Case, Sequence Diagram, Class Diagram, ERD).
   - Diagram alir sistem (Flowchart).

2. **[SPESIFIKASI_TEKNIS_DATABASE_API.md](SPESIFIKASI_TEKNIS_DATABASE_API.md)**
   - Landasan matematis Algoritma Haversine Formula ($d = R \cdot c$) untuk Bab 2 & Bab 3 skripsi.
   - Kontrak API Supabase PostgreSQL & Realtime Channel.
   - Mapping panduan penulisan Bab 1, 2, 3, dan 4 skripsi.

3. **[schema.sql](schema.sql)**
   - Skema DDL PostgreSQL + PostGIS siap pakai (`teams`, `users`, `post_locations`, `shifts`, `schedules`, `attendances`, `location_logs`, `activity_reports`, `emergency_alerts`).
   - Seeder awal untuk 8 regu, master posko, dan akun pengujian demo.

---

## 🚀 Panduan Menjalankan Proyek

### 1. Web Administrator (`/admin_web`)
```bash
cd admin_web
npm install
# Salin konfigurasi environment
cp .env.example .env.local
# Sesuaikan NEXT_PUBLIC_SUPABASE_URL dan anon key
npm run dev
```
Buka `http://localhost:3000` di peramban.

### 2. Mobile Android (`/mobile_app`)
```bash
cd mobile_app
flutter pub get
flutter run
```

---

## 👨‍💻 Pengembang
- **Nama:** Diyanto
- **Institusi:** Satuan Polisi Pamong Praja Kabupaten Indramayu
