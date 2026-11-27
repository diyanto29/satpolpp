# Rancangan Teknis & Cetak Biru Implementasi Skripsi
## Sistem Pemantauan Penjagaan & Laporan Kegiatan Satpol PP

Dokumen ini berisi spesifikasi teknis lengkap yang siap dimasukkan ke dalam **Bab 3 (Metodologi & Perancangan Sistem)** dan **Bab 4 (Implementasi)** skripsi Anda.

---

## 1. Rumus Matematis Geofencing (Haversine Formula)

> **Catatan Ujian Skripsi:**  
> Dosen penguji sering menanyakan: *"Bagaimana sistem memvalidasi bahwa anggota benar-benar berada di pos penjagaan (Pendopo / Mako) saat melakukan check-in?"*.  
> Gunakan **Haversine Formula** untuk menghitung jarak lingkaran besar (*great-circle distance*) antara koordinat posko dan koordinat perangkat anggota.

### Persamaan Matematis:
$$a = \sin^2\left(\frac{\Delta \varphi}{2}\right) + \cos(\varphi_1) \cdot \cos(\varphi_2) \cdot \sin^2\left(\frac{\Delta \lambda}{2}\right)$$
$$c = 2 \cdot \text{atan2}\left(\sqrt{a}, \sqrt{1-a}\right)$$
$$d = R \cdot c$$

**Keterangan Variabel:**
- $\varphi_1, \varphi_2$ : Latitude titik Posko dan Latitude perangkat anggota (dalam satuan radian).
- $\Delta \varphi = \varphi_2 - \varphi_1$ : Selisih Latitude.
- $\Delta \lambda = \lambda_2 - \lambda_1$ : Selisih Longitude.
- $R$ : Radius rata-rata bumi ($\approx 6.371.000\text{ meter}$).
- $d$ : Jarak aktual antara perangkat dan posko (dalam satuan meter).

**Logika Keputusan (Geofence Decision):**
$$\text{Status Presensi} = \begin{cases} \text{Diterima (Dalam Posko)}, & \text{jika } d \le \text{radius\_meters} \\ \text{Ditolak (Di Luar Jangkauan)}, & \text{jika } d > \text{radius\_meters} \end{cases}$$

---

## 2. Spesifikasi Kontrak REST API (Mobile Android $\leftrightarrow$ Backend)

Semua *endpoint* terlindungi menggunakan autentikasi Bearer Token JWT:  
`Authorization: Bearer <token_jwt>`

### 2.1 `POST /api/auth/login`
- **Fungsi:** Autentikasi anggota dari aplikasi Android.
- **Request Body:**
  ```json
  {
    "nip": "198501012010011002",
    "password": "password123"
  }
  ```
- **Response Success (200 OK):**
  ```json
  {
    "status": "success",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6...",
    "user": {
      "id": 12,
      "name": "Bripka Hendra",
      "nip": "198501012010011002",
      "role": "anggota",
      "team": {
        "id": 2,
        "name": "Regu 2"
      }
    }
  }
  ```

---

### 2.2 `GET /api/schedule/today`
- **Fungsi:** Mengambil jadwal dinas hari ini untuk anggota yang login.
- **Response Success (200 OK):**
  ```json
  {
    "has_duty": true,
    "schedule": {
      "id": 45,
      "date": "2026-11-10",
      "shift": {
        "id": 1,
        "name": "Shift Pagi",
        "start": "08:00",
        "end": "20:00"
      },
      "post": {
        "id": 1,
        "name": "Pos Pendopo",
        "latitude": -6.89450000,
        "longitude": 107.61020000,
        "radius_meters": 150
      }
    },
    "attendance_status": "not_checked_in"
  }
  ```

---

### 2.3 `POST /api/attendance/check-in`
- **Fungsi:** Melakukan presensi masuk saat berada di Pos Pendopo atau Mako.
- **Request Body:**
  ```json
  {
    "schedule_id": 45,
    "latitude": -6.89452100,
    "longitude": 107.61019500,
    "is_mock_location": false
  }
  ```
- **Response Valid (200 OK):**
  ```json
  {
    "status": "success",
    "message": "Presensi berhasil. Mulai dinas di Pos Pendopo.",
    "attendance_id": 89
  }
  ```
- **Response Gagal (422 Unprocessable):**
  ```json
  {
    "status": "failed",
    "message": "Presensi ditolak! Posisi Anda terdeteksi 450 meter di luar Pos Pendopo."
  }
  ```

---

### 2.4 `POST /api/tracking/ping`
- **Fungsi:** Mengirim koordinat berkala dari Background Service Android (tiap 1–3 menit).
- **Request Body:**
  ```json
  {
    "attendance_id": 89,
    "latitude": -6.89612000,
    "longitude": 107.61245000,
    "speed": 4.2,
    "accuracy": 8.5,
    "battery_level": 78,
    "recorded_at": "2026-11-10 14:15:30"
  }
  ```

---

### 2.5 `POST /api/reports/submit` (Multipart / Form-Data)
- **Fungsi:** Mengirim laporan kegiatan patroli / penindakan lapangan.
- **Form Fields:**
  - `attendance_id`: `89`
  - `category`: `penertiban_pkl` (Pilihan: `patroli_rutin`, `penertiban_pkl`, `trantibum`, `miras_asusila`, `pengamanan_giat`, `lainnya`)
  - `location_name`: `Jl. Merdeka Depan Toserba`
  - `reported_person`: `Bpk. Anwar (Pedagang Es)`
  - `reported_person_contact`: `081234567890`
  - `description`: `Gerobak PKL berjualan di atas trotoar mengganggu pejalan kaki.`
  - `action_taken`: `Diberikan pembinaan humanis dan diarahkan relokasi ke zona PKL resmi.`
  - `latitude`: `-6.89840000`
  - `longitude`: `107.61420000`
  - `photo`: `[File Gambar dari Kamera In-App]`

---

### 2.6 `GET /api/web/monitoring/live`
- **Fungsi:** Mengambil data koordinat seluruh personil yang sedang aktif dinas untuk ditampilkan pada Peta Web Admin.
- **Response Success (200 OK):**
  ```json
  {
    "active_personnel": [
      {
        "user_id": 12,
        "name": "Bripka Hendra",
        "team": "Regu 2",
        "post": "Pos Pendopo",
        "shift": "Shift Pagi",
        "last_position": {
          "latitude": -6.89840000,
          "longitude": 107.61420000,
          "updated_at": "14:24:10",
          "battery": 78
        },
        "status": "patroli"
      }
    ]
  }
  ```

---

### 2.7 `GET /api/web/monitoring/timeline/{attendance_id}`
- **Fungsi:** Mengambil jejak rekam linimasa tilok patroli personil tertentu.
- **Response Success (200 OK):**
  ```json
  {
    "attendance_id": 89,
    "user_name": "Bripka Hendra",
    "team": "Regu 2",
    "polyline_route": [
      [-6.89450000, 107.61020000],
      [-6.89520000, 107.61150000],
      [-6.89840000, 107.61420000]
    ],
    "timeline_events": [
      {
        "time": "08:00:00",
        "type": "check_in",
        "title": "Check-in Pos Pendopo"
      },
      {
        "time": "11:15:20",
        "type": "report",
        "title": "Penertiban PKL di Jl. Merdeka",
        "photo_url": "/storage/reports/lap_89_1.jpg",
        "details": "Bpk. Anwar - Himbauan Relokasi"
      }
    ]
  }
  ```

---

## 3. Desain Wireframe UI/UX

### 3.1 Aplikasi Android (Mobile)
```
┌───────────────────────────────┐  ┌───────────────────────────────┐
│     SATPOL PP MOBILE APPS     │  │       STATUS PIKET DINAS      │
├───────────────────────────────┤  ├───────────────────────────────┤
│  NIP:                         │  │ Status: SEDANG BERDINAS       │
│  [ 198501012010011002       ] │  │ Posko : Pos Pendopo           │
│  Password:                    │  │ Regu  : Regu 2 (5 Personil)   │
│  [ ******************       ] │  │ Shift : Pagi (08:00 - 20:00)  │
│                               │  │ GPS   : Aktif (Terpantau)     │
│  [       MASUK PIKET        ] │  ├───────────────────────────────┤
│                               │  │  [  INPUT LAPORAN PATROLI  ]  │
│                               │  │                               │
│                               │  │  [ 🚨 TOMBOL SIAGA / SOS  ]   │
│                               │  │                               │
│                               │  │  [      SELESAI SHIFT     ]   │
└───────────────────────────────┘  └───────────────────────────────┘
          (Layar Login)                     (Dashboard Dinas Aktif)
```

### 3.2 Web Administrator (Peta Live & Linimasa Tilok)
```
┌─────────────────────────────────────────────────────────────────────────────┐
│ SATPOL PP MONITORING CENTER  | Shift: Pagi | Pos: Semua | Aktif: 11 Personil│
├───────────────────────────────────┬─────────────────────────────────────────┤
│ [ PETA LIVE MONITORING ]          │ [ LINIMASA TILOK & RIWAYAT PATROLI ]    │
│                                   │                                         │
│   Pos Pendopo (Marker Biru)       │ Pilih: Bripka Hendra (Regu 2)           │
│        \                          │ ─────────────────────────────────────── │
│         \ (Polyline Rute)         │ 08:00 : Check-in Pos Pendopo            │
│          \                        │ 09:30 : Tiba di Alun-Alun (Tilok 1)     │
│           • Tilok 1 (Alun-alun)   │ 10:45 : Patroli Jl. Merdeka (Tilok 2)   │
│            \                      │ 11:15 : 📸 Laporan: Penertiban PKL      │
│             ★ Tilok 2 (Lapor PKL) │         [Lihat Foto Bukti]              │
│                                   │ 12:30 : Kembali ke Pos Pendopo          │
│   Pos Mako (Marker Hijau)         │ ─────────────────────────────────────── │
│   • Regu 1 Siaga di Markas        │ Status Baterai: 78% | Jarak: 4.8 KM     │
│                                   │ [ Cetak Berita Acara Patroli (PDF) ]    │
└───────────────────────────────────┴─────────────────────────────────────────┘
```

### 3.3 Web Administrator: Pusat Audit Laporan Multi-Perspektif
```
┌─────────────────────────────────────────────────────────────────────────────┐
│ AUDIT LAPORAN & INTELIJEN OPERASIONAL | 14 Nov 2026 | [ Ekspor SPJ (PDF) ]  │
├─────────────────────────────────────────────────────────────────────────────┤
│ [ 👤 Linimasa Personil ] [ 👥 Aktivitas Regu ] [ 📅 Rekap Shift ] [ 📸 Galeri]│
├─────────────────────────────────────────────────────────────────────────────┤
│ Pilih Personil: [Bripka Hendra (Regu 2)] [Briptu Agus] [Bripda Dani] ...    │
│ Deret Tanggal : [Sen 10] [Sel 11] [Rab 12] [Kam 13] [Jum 14 (Hari Ini ⭐)]  │
├──────────────────────────────────────┬──────────────────────────────────────┤
│ [ KRONOLOGI LINIMASA DINAS ]         │ [ MINI PETA LINTASAN JEJAK GPS ]     │
│ 08:03 - Presensi Masuk (Geofence 34m)│ ┌──────────────────────────────────┐ │
│ 09:20 - Target Tilok 1: Alun-Alun    │ │ Pos Pendopo ──> Tilok Alun-Alun  │ │
│ 10:42 - Penertiban PKL Pasar Baru    │ │       │                          │ │
│         [Lihat Foto Geotag Watermark]│ │       └──> Pasar Baru (Lapor)    │ │
│ 12:15 - Siaga Posko & ISHOMA         │ └──────────────────────────────────┘ │
│ 14:35 - Target Tilok 2: Taman Cimanuk│ Capaian Tilok: 4/4 Selesai (100%)    │
│ 16:50 - Target Tilok 3: Simpang Lima │ Jarak: 14.8 KM | Anti-Mock: VALID    │
│ 20:05 - Apel Selesai Dinas & Out     │ [ Cetak Lembar Logbook Harian (PDF)] │
└──────────────────────────────────────┴──────────────────────────────────────┘
```

---

## 4. Panduan Penyusunan Bab Skripsi

| Bab Skripsi | Sub-bab Terkait | Bahan yang Sudah Tersedia |
| :--- | :--- | :--- |
| **BAB I** | Latar Belakang & Batasan Masalah | Pembagian 8 regu, 2 posko (Pendopo & Mako), shift pagi/malam, masalah linimasa patroli & privasi GPS. |
| **BAB II** | Landasan Teori | Rumus Haversine Formula, Geofencing, GPS Foreground Service, Real-time WebSockets / REST API, Cyclic Permutation Group. |
| **BAB III** | Analisis Kebutuhan & Desain UML | PRD, Use Case Diagram, Sequence Diagram, Activity Flowchart, Class Diagram, ERD 3NF, dan Model Kolaboratif Delegasi Regu. |
| **BAB IV** | Implementasi & Pengujian | Skema DDL Database (`schema.sql`), API Endpoints, Mockup UI, Pusat Audit Laporan Multi-Perspektif (Linimasa Personil, Deret Tanggal, Mini Route Map Leaflet), Matriks Pengujian Black Box. |

