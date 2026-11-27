---
name: satpolpp-supabase-backend
description: Panduan dan spesifikasi arsitektur backend PostgreSQL Supabase untuk Sistem Satpol PP. Mencakup skema database, ekstensi PostGIS, fungsi validasi Geofencing ST_DWithin, Supabase Realtime Channels, Storage Buckets, dan Row Level Security (RLS).
---

# Satpol PP Supabase Backend Architecture & Database Guide

Dokumen skill ini adalah referensi otoritatif untuk backend Supabase PostgreSQL pada Sistem Pemantauan Penjagaan & Laporan Kegiatan Satpol PP.

---

## 1. Konfigurasi Lingkungan & Ekstensi

- **Database Engine**: PostgreSQL 15+ (Supabase)
- **Ekstensi Spasial Wajib**:
  ```sql
  CREATE EXTENSION IF NOT EXISTS postgis;
  ```
- **Storage Bucket Wajib**:
  - `report-photos`: Tempat penyimpanan foto barang bukti kejadian / penindakan lapangan (Public read dengan policy upload authenticated).

---

## 2. Struktur Tabel Inti & Relasi

1. `teams`: Master 8 Regu operasional.
2. `users`: Anggota Satpol PP, Admin Markas, dan Pimpinan (Kasatpol PP).
3. `post_locations`: Pos Pendopo dan Pos Mako (Koordinat latitude, longitude, dan radius geofence dalam meter).
4. `patrol_checkpoints`: Master titik lokasi (Tilok) target patroli wilayah (misal: Alun-Alun, Pasar Baru, Simpang Pemda).
5. `shifts`: Shift Pagi (08:00 - 20:00) dan Shift Malam (20:00 - 08:00).
6. `schedules`: Roster penjadwalan dinas (Tanggal, Regu, Shift, Posko Penempatan).
7. `attendances`: Presensi dinas (Check-in time, check-out time, koordinat check-in).
8. `location_logs`: Rekam jejak GPS tracking pergerakan anggota aktif (Latitude, Longitude, Kecepatan, Akurasi, Baterai, Timestamp).
9. `activity_reports`: Laporan penindakan/kegiatan patroli (Kategori pelanggaran perda/trantibum, nama terlapor/narsum, tindakan, koordinat, path foto).
10. `emergency_alerts`: Sinyal tombol darurat SOS anggota lapangan.

---

## 3. Fungsi Spasial Geofencing (PostGIS)

```sql
-- Validasi apakah anggota berada dalam radius posko penugasan
CREATE OR REPLACE FUNCTION validate_geofence_checkin(
  p_user_lat double precision,
  p_user_lng double precision,
  p_post_id int
) RETURNS json AS $$
DECLARE
  v_post_geom geography;
  v_post_radius int;
  v_user_geom geography;
  v_distance_meters double precision;
  v_is_valid boolean;
BEGIN
  SELECT 
    ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)::geography, 
    radius_meters
  INTO v_post_geom, v_post_radius
  FROM post_locations WHERE id = p_post_id;

  v_user_geom := ST_SetSRID(ST_MakePoint(p_user_lng, p_user_lat), 4326)::geography;
  v_distance_meters := ST_Distance(v_user_geom, v_post_geom);
  v_is_valid := (v_distance_meters <= v_post_radius);

  RETURN json_build_object(
    'is_valid', v_is_valid,
    'distance_meters', round(v_distance_meters::numeric, 2),
    'allowed_radius_meters', v_post_radius
  );
END;
$$ LANGUAGE plpgsql;
```

---

## 4. Konfigurasi Supabase Realtime

Aktifkan replikasi realtime untuk tabel-tabel berikut:
```sql
ALTER PUBLICATION supabase_realtime ADD TABLE location_logs;
ALTER PUBLICATION supabase_realtime ADD TABLE activity_reports;
ALTER PUBLICATION supabase_realtime ADD TABLE emergency_alerts;
```

Dengan konfigurasi ini, Web Admin dapat memantau pergerakan marker, notifikasi laporan masuk, dan sinyal SOS secara instan via WebSocket.
