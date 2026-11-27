---
name: satpolpp-admin-web
description: Panduan arsitektur dan standar pengembangan untuk portal Web Administrator Satpol PP (Next.js 16 App Router, Tailwind CSS, Leaflet.js, Supabase Realtime CDC, Roster Penjadwalan 8 Regu, Pemantauan Peta Live, Linimasa Patroli Tilok, dan Ekspor SPJ PDF).
---

# Satpol PP Admin Web Architecture & Standards Guide

Dokumen skill ini adalah referensi otoritatif pengembangan aplikasi **Web Administrator** Satpol PP (`/admin_web`), portal terpusat untuk Staf Markas, Perwira Jaga, dan Pimpinan (Kasatpol PP).

---

## 1. Arsitektur Teknologi & Folder

- **Framework**: Next.js 16 (App Router) + TypeScript + Tailwind CSS
- **Design System**: Mengikuti `satpolpp-design-system` (Style "Shipora Fleet & Patrol" — Canvas off-white `#F8F9FA`, floating white cards `rounded-2xl` dengan soft shadow, signature **Yellow CTA `#FACC15`**, teks heading `#0F172A`).
- **Peta Interaktif**: `leaflet` + `@types/leaflet` (Menggunakan Basemap Terang Minimalis seperti CartoDB Positron / OSM Light, dengan rute polyline warna kuning emas `#FACC15` tebal 5px).
- **Database & Realtime**: `@supabase/ssr` (Cookie-based auth) & `@supabase/supabase-js` (Realtime CDC postgres_changes)
- **Ekspor Laporan**: `jspdf` + `html2canvas` (Laporan resmi SPJ PDF berkop dinas) dan `xlsx`
- **Struktur Rute (`admin_web/src/app/`):**
  - `/(auth)/login`: Halaman otentikasi NIP / email staf & pimpinan.
  - `/dashboard`: Metrik ringkasan (personil aktif shift pagi/malam, total regu berdinas, jumlah insiden hari ini).
  - `/dashboard/monitoring`: Peta interaktif Leaflet real-time menampilkan marker posisi anggota di Pos Pendopo, Pos Mako, dan patroli.
  - `/dashboard/linimasa`: Pemantauan riwayat rute patroli per anggota/regu, polyline breadcrumbs, dan deteksi kunjungan Tilok.
  - `/dashboard/tilok`: Master pemetaan titik lokasi (Tilok) rawan / target patroli wilayah (Alun-Alun, Pasar Baru, Simpang Pemda).
  - `/dashboard/jadwal`: Manajemen roster penjadwalan 8 regu (Shift Pagi: 08:00 - 20:00 & Shift Malam: 20:00 - 08:00).
  - `/dashboard/laporan`: Verifikasi & validasi laporan pelanggaran/kegiatan lapangan lengkap dengan foto geotagged.
  - `/dashboard/personil`: Master data personil dan plotting 8 regu (5–6 anggota per regu).

---

## 2. Standar Pemantauan Peta Realtime (Leaflet + Supabase Realtime)

1. **Inisialisasi Peta Leaflet:**
   - Gunakan komponen *Dynamic Import* dengan `ssr: false` untuk komponen Map Leaflet di Next.js agar tidak terjadi error `window is not defined`.
2. **Koneksi Supabase Realtime:**
   ```typescript
   const channel = supabase
     .channel('realtime-patroli')
     .on(
       'postgres_changes',
       { event: 'INSERT', schema: 'public', table: 'location_logs' },
       (payload) => {
         const { attendance_id, latitude, longitude, speed } = payload.new;
         updatePersonnelMarker(attendance_id, latitude, longitude);
         appendPolylineRoute(attendance_id, [latitude, longitude]);
       }
     )
     .subscribe();
   ```
3. **Pembeda Visual Marker:**
   - **Pos Pendopo:** Lingkaran biru + geofence radius 150m.
   - **Pos Mako:** Lingkaran hijau + geofence radius 150m.
   - **Personil Patroli:** Marker bergerak warna amber / emas dengan animasi denyut (*pulsing ring*).
   - **Titik Insiden / Laporan:** Pin merah menyala dengan popup foto geotagged.

---

## 3. Modul Linimasa Tilok & Ekspor Laporan SPJ

1. **Output Linimasa Runtut Waktu:**
   - Waktu check-in di posko.
   - Titik-titik singgah Tilok (dengan durasi berhenti dalam menit).
   - Penindakan / laporan yang diterbitkan di koordinat tertentu.
2. **Ekspor PDF Berkepala Dinas:**
   - Header berkop resmi Satuan Polisi Pamong Praja.
   - Rekap tabel kehadiran personil regu.
   - Lampiran foto bukti penindakan dengan metadata stempel waktu dan koordinat GPS.
