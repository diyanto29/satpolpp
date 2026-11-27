# Standar Pengembangan & Panduan AI Agent Proyek Satpol PP

Dokumen ini adalah pedoman utama bagi AI Agent dalam mengembangkan **Sistem Pemantauan Penjagaan dan Laporan Kegiatan Satpol PP Berbasis Android dan Web**:

## 1. Modul Proyek
- **Web Administrator (`/admin_web`)**: Next.js 16 (App Router) + Tailwind CSS + Leaflet.js + Supabase Realtime CDC + jsPDF.
- **Mobile Android (`/mobile_app`)**: Flutter 3 + Riverpod + Supabase Flutter + Foreground Location Tracking + In-App Camera Watermark Geotagging.
- **Backend & Database (`/supabase`)**: PostgreSQL 15 + PostGIS (`ST_DWithin` geofencing) + Supabase Realtime + Supabase Storage (`report-photos`).

## 2. Skills yang Tersedia (`.agents/skills/`)
- `satpolpp-admin-web`: Panduan arsitektur Next.js, Leaflet live map, roster 8 regu, dan linimasa tilok.
- `satpolpp-flutter-mobile`: Panduan arsitektur Flutter, Riverpod, background geolokasi dinas, dan kamera in-app.
- `satpolpp-supabase-backend`: Panduan arsitektur Supabase, PostGIS geofencing, channel realtime, dan storage.
- `satpolpp-anti-ai-slop-web`: Standar UI/UX web dashboard agar tidak tampak generik.
- `satpolpp-design-system`: Design System resmi berbasis referensi "Shipora Fleet & Patrol" (Kanvas warm light `#F8F9FA`, kartu putih `rounded-2xl` shadow-soft, signature Yellow CTA `#FACC15`, peta light minimalis dengan rute polyline emas, dan personnel profile card).
- `satpolpp-security-audit`: Audit keamanan RLS, session, dan validasi koordinat anti-mock.

## 3. Rules yang Berlaku (`.agents/rules/`)
- `datatable_and_shipora_list_rule.md`: Standar tampilan DataTable dan pengalih Card/Table sesuai referensi Shipora UI.
- `feature_structure_and_naming_rule.md`: Standar penamaan folder fitur (data, domain, presentation).
- `performance_and_smoothness_rule.md`: Optimasi 60 FPS di Flutter dan rendering marker Leaflet tanpa lag.
- `responsive_layout_and_tablet_rule.md`: Layout responsif untuk layar HP anggota dan layar monitor markas.
- `riverpod_and_state_management_rule.md`: Standar arsitektur reactive Riverpod di Flutter.

