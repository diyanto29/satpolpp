# Product Requirement Document (PRD) & Desain Sistem
## Sistem Pemantauan Penjagaan dan Laporan Kegiatan Berbasis Android dan Website
**Studi Kasus:** Satuan Polisi Pamong Praja (Satpol PP)

> **Pernyataan Kebutuhan Inti Pengguna (User Requirement Statement):**  
> *"Check-in petugas pos piket menggunakan Geofencing untuk memvalidasi kehadiran sesuai jadwal shift bertugas (pagi/malam) dan pemetaan titik lokasi (tilok) untuk monitoring patroli. Setelah check-in berhasil, aplikasi mobile akan mengaktifkan GPS tracking untuk memonitoring pergerakan patroli secara real-time dan menampilkan datanya pada web administrator, serta memfasilitasi pengiriman laporan foto geotagging apabila ditemukan pelanggaran di lapangan."*

---

## 1. Pendahuluan & Latar Belakang (Konteks Skripsi)

### 1.1 Latar Belakang
Satuan Polisi Pamong Praja (Satpol PP) memiliki peran krusial dalam penegakan Peraturan Daerah (Perda), pemeliharaan ketenteraman dan ketertiban umum (Trantibum), serta perlindungan masyarakat. Operasional harian Satpol PP melibatkan piket penjagaan di pos strategis (seperti **Pendopo** dan **Mako**) serta kegiatan **patroli wilayah**.

Kondisi operasional:
- Terbagi dalam **8 Regu** operasional (masing-masing 5–6 personil).
- Rotasi dinas terbagi menjadi **Shift Pagi** dan **Shift Malam**.
- Penempatan posko utama: **Pos Pendopo** (dengan agenda patroli keliling titik lokasi) dan **Pos Mako** (penjagaan markas dan siaga personil).

**Permasalahan:**
1. **Validasi Keberadaan & Rute Patroli:** Sulit memverifikasi apakah personil piket benar-benar berada di pos/melakukan rute patroli sesuai target tilok (titik lokasi) atau hanya formalitas.
2. **Pelaporan Masih Konvensional:** Pelaporan lewat grup chat (WhatsApp) atau buku register fisik menyebabkan foto kejadian tercecer, kronologi tidak terstruktur, dan sulit direkapitulasi pimpinan menjadi SPJ/laporan resmi.
3. **Isu Privasi Pelacakan GPS:** Pelacakan posisi tidak boleh dilakukan 24 jam penuh tanpa henti; pelacakan hanya boleh aktif **selama shift piket resmi berlangsung** saat personil bertugas.

### 1.2 Tujuan Sistem
1. Menyediakan aplikasi Android bagi anggota untuk presensi berbasis lokasi (geofencing), pelacakan posisi real-time selama piket, dan input laporan kegiatan/insiden berbukti foto tergeotag.
2. Menyediakan aplikasi Web Administrator bagi pimpinan dan pengelola piket untuk manajemen jadwal shift, pemantauan linimasa pergerakan personil di peta digital, serta ekspor laporan otomatis.
3. Menjamin transparansi, kedisiplinan, dan akuntabilitas penugasan lapangan Satpol PP.

### 1.3 Batasan Masalah (Scoping Skripsi)
1. Tracking posisi GPS anggota **hanya aktif** ketika anggota melakukan *check-in piket* pada jadwal shift yang sah dan berhenti otomatis saat *check-out* atau shift berakhir.
2. Lokasi penjagaan dibagi atas Pos Pendopo dan Pos Mako dengan pembagian 8 regu.
3. Fitur laporan kejadian mencakup foto kamera langsung (mencegah manipulasi foto galeri), identitas narasumber/terlapor, titik koordinat, dan uraian tindakan.

---

## 2. Pengguna Sistem (User Roles & Permissions)

| Peran (Role) | Platform | Hak Akses & Tanggung Jawab |
| :--- | :--- | :--- |
| **Super Admin / Staf Markas** | Web Admin | Mengelola master data (regu, anggota, titik posko, master perda/kategori insiden), menginput jadwal piket bulanan/mingguan, serta memvalidasi laporan. |
| **Pimpinan / Kasatpol PP / Kasi** | Web Admin | Memantau peta live tracking (posisi semua anggota piket aktif), melihat dashboard metrik insiden harian, dan mencetak laporan rekapitulasi. |
| **Anggota Regu Piket** | Android App | Melakukan check-in/check-out dinas piket, mengirimkan lokasi berkala (latar belakang), mengisi laporan insiden/patroli beserta dokumentasi foto, dan melihat riwayat tugas pribadi. |

---

## 3. Fitur Utama & Nilai Tambah (Feature Breakdown)

### 3.1 Aplikasi Mobile Android (Personil Lapangan)
1. **Autentikasi & Validasi Jadwal:**
   - Login menggunakan NIP / No. Anggota & Password.
   - Pengecekan otomatis apakah hari ini anggota terjadwal piket dan pada shift apa (Pagi/Malam).
2. **Check-in / Check-out Dinas:**
   - Validasi Geofencing: Anggota hanya bisa check-in jika berada dalam radius tertentu (misal: 100 meter) dari Pos Pendopo atau Pos Mako.
   - Begitu check-in sukses, **Android Foreground Service** aktif mengirimkan koordinat GPS setiap interval tertentu (misal: tiap 1–3 menit).
3. **Deteksi Anti-Fake GPS (Mock Location):**
   - Menolak presensi/laporan jika aplikasi mendeteksi penggunaan Fake GPS / Mock Location provider.
4. **Modul Laporan Kegiatan & Insiden (Patroli) — *Model Delegasi Regu Kolaboratif*:**
   - **Mekanisme Pelaporan Berbasis Regu (Team-Delegated Incident Reporting):**
     - Patroli Satpol PP dilakukan secara beregu (4–6 personil per kendaraan/posko). Untuk mencegah redundansi data (spam 6x laporan untuk 1 insiden yang sama), sistem menerapkan **1 Laporan per Kejadian/Tilok atas nama Regu**.
     - **Hak Akses Input:** Siapa saja personil di regu yang sedang aktif bertugas (Danru maupun anggota yang ditunjuk sebagai notulis/operator kamera) dapat memotret dan mengirimkan laporan.
     - **Atribusi Ganda:** Laporan mencatat individu pelapor (`user_id` pengunggah) sekaligus merekatkan penugasan resmi regu (`schedules.team_id`) serta shift dinas terkait.
     - **Pemberitahuan Realtime Tim (Anti-Double Submit):** Begitu satu anggota mengirimkan laporan, feed aplikasi mobile rekan satu regunya langsung ter-update secara otomatis (*"Laporan Tilok X telah diunggah oleh Bripda Y"*), mencegah personil lain mengirim laporan dobel.
   - **Kamera Langsung (Direct In-App Camera):** Mengunci pengambilan foto hanya dari kamera perangkat secara langsung (bukan memilih dari galeri file).
   - **Watermark Otomatis:** Foto otomatis ditempel cap teks koordinat GPS (lintang-bujur), tanggal, jam (WIB), nama regu, dan nama petugas pelapor.
   - **Form Laporan Terstruktur:**
     - Kategori Kegiatan: Patroli Rutin, Penertiban PKL, Trantibum, Miras/Pelanggaran Perda, Pengamanan Acara, dll.
     - Identitas Pihak Terkait / Terlapor / Narsum: Nama, No. Kontak (opsional), Status (Pedagang, Pelanggar, Saksi, Korban).
     - Tindakan yang Diambil: Himbauan Lisan Humanis, Surat Peringatan (SP), Penyitaan Barang Bukti, Relokasi ke Sentra Kuliner, dll.
     - Koordinat GPS lokasi kejadian tersimpan otomatis.
5. **Tombol Siaga / Darurat (SOS Button):**
   - Jika personil menghadapi anarkisme atau butuh bantuan personil tambahan di lapangan, satu klik tombol darurat akan mengirim alert instan ke Web Admin dengan koordinat terkini.

### 3.2 Aplikasi Web Administrator (Markas & Pimpinan)
1. **Live Map Monitoring & Command Center Tracking:**
   - **Multi-Personil & Regu Overview:** Peta digital interaktif berbasis Leaflet & Google Maps (Street/Satellite Hybrid) yang menampilkan seluruh armada dan personil yang aktif dinas.
   - **Mode Live Tracking 1 Petugas (Solo Focus & Camera Lock):**
     - **Auto-Pan Follow Mode:** Peta otomatis mengunci dan bergerak mengikuti titik koordinat petugas terpilih secara mulus (*smooth camera tracking*).
     - **Lingkaran Radar Target:** Marker petugas terpilih dilingkari target radar emas beranimasi (*pulsing golden reticle*).
     - **Cockpit Telemetri HUD (Heads-Up Display):** Menampilkan Speedometer *real-time* (km/h), Arah Haluan Kompas (derajat bearing), Status Integritas **Anti-Mock GPS (GPS Asli vs Tuyul)**, Daya Baterai HP, Nama Armada Mobil/Motor Dinas, dan Sasaran Tilok Selanjutnya.
     - **Aksi Cepat Disposisi & Panggilan:** Tombol *1-Click Panggil Petugas* via telepon seluler dan *Form Disposisi Cepat* yang langsung mengirimkan instruksi mendesak ke layar HP anggota.
   - **Pemutar Riwayat Rute Interaktif (Route Time-Scrubber Replay):**
     - Kontrol player (*Play, Pause, Reset, Speed 1x/2x/4x*) dan Slider Garis Waktu (08:00 WIB s/d 15:30 WIB).
     - Memungkinkan pimpinan memutar ulang riwayat pergerakan koordinat GPS petugas sepanjang hari untuk mengaudit kepatuhan rute patroli.
   - **Geofencing Posko & Deteksi Radius Tilok:** Visualisasi lingkaran geofence Pos Pendopo (150m) dan Pos Mako (150m), serta penanda tilok target (Taman Cimanuk, Pasar Baru, Sport Centre, Simpang Lima).
2. **Detail Linimasa Tilok (Titik Lokasi / Breadcrumbs Trail):**
   - Saat admin mengklik salah satu anggota atau regu, sistem menampilkan **jalur rute/jejak pergerakan (polyline)** yang dilalui hari itu, lengkap dengan:
     - Waktu tiba di tiap titik (timestamp).
     - Titik perhentian/patroli (waypoint stop).
     - Pin penanda di mana saja laporan insiden dibuat.
     - Total jarak tempuh patroli regu.
3. **Manajemen Roster & Jadwal Piket:**
   - Kalender penugasan shift interaktif.
   - Plotting 8 regu ke Pos Pendopo dan Pos Mako untuk Shift Pagi (08.00–20.00) dan Shift Malam (20.00–08.00).
4. **Pusat Audit Laporan & Intelijen Operasional Multi-Perspektif:**
   Portal laporan terbagi menjadi **4 (empat) sub-menu perspektif audit** yang saling terintegrasi:
   - **Sub-Menu A: Linimasa Personil (*Audit Individu Harian*):**
     - Selector personil cepat dilengkapi **Fitur Live Search** (pencarian instan berdasarkan Nama, NIP, atau Regu).
     - **Deret Tanggal Horisontal & Custom Date Picker:** Deretan kartu kalender 14 hari interaktif plus pemilih tanggal kustom (*date picker input*) untuk mengakses data historis tanggal mana pun.
     - **Kartu Ringkasan Kehadiran:** Jam masuk (check-in geofencing posko), jam pulang (check-out), status anti-mock GPS, total durasi aktif, dan estimasi jarak tempuh patroli (km).
     - **Linimasa Kronologis Vertikal (*Duty Stepper*) & Filter Pencarian:** Rangkaian peristiwa dari check-in, kunjungan target tilok (Alun-Alun, Pasar Baru, Cimanuk, Simpang Lima), tindakan penertiban insiden berfoto geotag, hingga apel check-out, lengkap dengan search bar filter kegiatan.
     - **Dual-View Mini Route Map:** Mini peta Leaflet yang merender garis polyline jejak GPS dan titik singgah secara otomatis.
     - **Ekspor Lembar Logbook Harian (PDF):** Cetak 1 lembar riwayat dinas harian personil untuk bukti fisik SKP dinas.
   - **Sub-Menu B: Aktivitas Regu (*Audit Kinerja Tim*):**
     - Memilih Regu (Regu 1 s/d Regu 8) dan tanggal penugasan.
     - Roster personil hadir (tingkat kehadiran 100%, jam check-in, dan level baterai HP).
     - Rekap tilok yang dikunjungi bersama dan daftar seluruh laporan penindakan yang dibuat oleh regu tersebut.
   - **Sub-Menu C: Rekap Shift & Posko (*Audit Penugasan & SPJ*):**
     - Memilih Tanggal dan Shift (Shift Pagi: 08.00–20.00 vs Shift Malam: 20.00–08.00).
     - Audit posko ganda: Penempatan Regu di Pos Pendopo dan Pos Mako.
     - Statistik agregat penindakan Perda (Penertiban PKL, Trantibum, Reklame Liar, Miras/Asusila).
     - 1-Click Ekspor Berkas SPJ Resmi (PDF).
   - **Sub-Menu D: Galeri Bukti Lapangan (*Geotagged Proof Feed*):**
     - Feed kartu foto penindakan ber-watermark geotag dan filter kategori untuk audit visual dan verifikasi persetujuan admin markas.
5. **Ekspor & Rekapitulasi Laporan (SPJ-Ready, Logbook, & Penarikan Periode Triwulan/3 Bulan):**
   - **Fitur Dialog Penarikan Laporan Periode (Export Period Modal):**
     - Memfasilitasi pimpinan dan bendahara pengeluaran dalam mencetak arsip pertanggungjawaban dinas untuk masa lampau (historis) maupun periode evaluasi berjalan.
     - **Pilihan Preset Cepat (Quick Presets):**
       - ⚡ *Hari Ini* (Rekapitulasi Harian)
       - ⚡ *Bulan Ini* (Bulan Berjalan, misal November 2026)
       - ⚡ *Bulan Lalu* (Masa Anggaran Sebelumnya, misal Oktober 2026)
       - ⚡ *3 Bulan Terakhir (Rolling 90 Hari)*
       - ⚡ *Siklus Triwulan Anggaran APBD Pemkab:*
         - **Triwulan I (Q1):** 1 Januari – 31 Maret
         - **Triwulan II (Q2):** 1 April – 30 Juni (Laporan Kinerja Semester I)
         - **Triwulan III (Q3):** 1 Juli – 30 September (Pra-Perubahan Anggaran)
         - **Triwulan IV (Q4):** 1 Oktober – 31 Desember (Laporan Akhir Tahun / LPJ Kasatpol PP ke Bupati & BPK)
       - ⚡ *Rentang Tanggal Kustom (Custom Date Range):* Bebas memilih *Tanggal Mulai (Start Date)* dan *Tanggal Selesai (End Date)* melalui Date Picker native untuk audit kasus insidental.
     - **Filter Penugasan & Kepatuhan:** Opsi penyaringan data per Regu Operasional (Semua Regu vs Regu 1–8) dan opsi status verifikasi (Semua Laporan vs Hanya yang Terverifikasi SPJ).
     - **Live Estimasi Data:** Menampilkan kalkulator real-time jumlah sesi roster piket dan jumlah penindakan tilok yang tercakup dalam rentang waktu yang dipilih.
   - **Format Output Berkas:**
     - **PDF Berkas SPJ Resmi:** Dilengkapi Kop Resmi Surat Pemkab Indramayu, nomor berita acara dinamis, kotak ringkasan eksekutif KPI periode (Total Dinas, Total Insiden, Kepatuhan), Tabel Roster 8 Regu, Tabel Rekapitulasi Penindakan Tilok, penomoran halaman otomatis (*Halaman X dari Y*), serta lembar pengesahan tanda tangan basah Kasatpol PP & Komandan Mako.
     - **Spreadsheet Multi-Sheet Native Excel (.xlsx):** Terdiri dari 3 lembar kerja (*Sheet 1: Ringkasan Eksekutif & Metadata Periode, Sheet 2: Rekap Penindakan Lapangan, Sheet 3: Roster Penjadwalan Piket*) siap diolah untuk pivot table dan audit Inspektorat Daerah.
     - **Lembar Logbook Harian Individu (PDF & Excel):** 1 lembar riwayat dinas harian personil untuk lampiran SKP (Sasaran Kinerja Pegawai).

---

## 4. Konsep Rinci Linimasa Tilok & Rekam Jejak Spasial (Penjelasan Teknis)

Konsep **Linimasa Tilok (Titik Lokasi)** yang ditampilkan di Web Admin terbagi atas 2 tampilan utama:

```
[ Mini Peta Jejak Rute Leaflet ] ================================================
[ Marker Pos Pendopo ] ──> [ Tilok 1: Alun-alun ] ──> [ Tilok 2: Pasar ] ──> ...
                           (Stop: 25 Menit)             (Lapor: Penertiban PKL)

[ Panel Samping: Duty Stepper Timeline ] ========================================
08:03 - Presensi Masuk di Pos Pendopo (Petugas: Bripka Hendra, Regu 2, Akurasi 12m)
09:20 - Tiba di Tilok 1: Alun-Alun Indramayu (Patroli Cipta Kondisi)
10:42 - Input Laporan Insiden di Tilok 2: Pasar Baru (Jl. Sudirman)
        * Kategori: Penertiban PKL Trotoar
        * Terlapor: Bpk. Anwar (Pedagang Es Buah)
        * Tindakan: Himbauan Humanis & Relokasi ke Sentra Kuliner
        * Bukti: [Foto In-App Geotag Watermark GPS]
12:15 - Kembali menuju Posko Pendopo (Siaga & ISHOMA)
14:35 - Tiba di Tilok 3: Taman Cimanuk (Himbauan Ketertiban)
16:50 - Tiba di Tilok 4: Simpang Lima (Pemantauan Arus & Reklame)
20:05 - Apel Selesai Dinas & Serah Terima Shift Malam
```

Dengan konsep ini, pimpinan mendapatkan bukti autentik bahwa patroli benar-benar dilaksanakan ke titik-titik rawan tanpa rekayasa.

---

## 5. Diagram UML (Unified Modeling Language)

### 5.1 Use Case Diagram

```mermaid
flowchart LR
    subgraph Aktor
        Admin["Admin / Pimpinan (Web)"]
        Anggota["Anggota Piket (Android)"]
        Sistem["Sistem Background Service"]
    end

    subgraph "Sistem Pemantauan & Pelaporan Satpol PP"
        UC1(["Login Akun"])
        UC2(["Kelola Data Anggota & 8 Regu"])
        UC3(["Input & Atur Jadwal Shift"])
        UC4(["Validasi Check-in (Geofencing)"])
        UC5(["Kirim Lokasi Berkala (GPS)"])
        UC6(["Input Laporan Kegiatan / Insiden"])
        UC7(["Monitoring Peta Realtime & Linimasa"])
        UC8(["Verifikasi Laporan & Filter"])
        UC9(["Cetak / Ekspor Rekap (PDF/Excel)"])
        UC10(["Kirim Sinyal SOS Darurat"])
    end

    Admin --> UC1
    Admin --> UC2
    Admin --> UC3
    Admin --> UC7
    Admin --> UC8
    Admin --> UC9

    Anggota --> UC1
    Anggota --> UC4
    Anggota --> UC6
    Anggota --> UC10

    UC4 -.->|Memicu Aktivasi| UC5
    Sistem --> UC5
```

---

### 5.2 Sequence Diagram: Proses Check-in, Tracking & Pelaporan

```mermaid
sequenceDiagram
    autonumber
    actor A as Anggota (Android)
    participant M as Aplikasi Android
    participant B as Backend Server (API)
    participant D as Database
    actor P as Admin / Pimpinan (Web)

    A->>M: Buka Aplikasi & Tekan "Mulai Piket"
    M->>B: Cek Jadwal Hari Ini (NIP, Lokasi GPS)
    B->>D: Query Jadwal & Radius Posko
    D-->>B: Status Valid (Shift Pagi - Pos Pendopo)
    B-->>M: Akses Diterima (Check-in Sukses)

    M->>M: Jalankan Background Location Service
    loop Setiap 2 Menit (Selama Shift Aktif)
        M->>B: POST /api/location (Lat, Long, Battery, Timestamp)
        B->>D: Simpan ke `location_logs`
        B-->>P: Broadcast WebSocket (Perbarui Marker Peta Web)
    end

    Note over A, M: Anggota Menemukan Pelanggaran / Giat Patroli
    A->>M: Buka Form Laporan Kegiatan
    M->>M: Ambil Foto Kamera + Watermark GPS
    A->>M: Isi Data Terlapor & Kronologi Tindakan
    A->>M: Tekan "Kirim Laporan"
    M->>B: POST /api/reports (Data + Gambar + GeoTag)
    B->>D: Simpan Laporan
    B-->>P: Notifikasi Laporan Masuk ke Web Admin
    P->>P: Review Laporan & Linimasa Rute
```

---

### 5.3 Class Diagram (Struktur Objek & Logika Backend)

```mermaid
classDiagram
    class User {
        +int id
        +string nip
        +string name
        +string phone
        +string role
        +int team_id
        +login()
        +logout()
    }

    class Team {
        +int id
        +string team_name
        +string leader_name
    }

    class Shift {
        +int id
        +string shift_name
        +time start_time
        +time end_time
    }

    class PostLocation {
        +int id
        +string post_name
        +double latitude
        +double longitude
        +int geofence_radius_meter
    }

    class Schedule {
        +int id
        +date schedule_date
        +int team_id
        +int shift_id
        +int post_location_id
    }

    class Attendance {
        +int id
        +int user_id
        +int schedule_id
        +datetime check_in_time
        +datetime check_out_time
        +double check_in_lat
        +double check_in_lng
        +string status
    }

    class LocationLog {
        +int id
        +int attendance_id
        +double latitude
        +double longitude
        +float speed
        +datetime recorded_at
    }

    class ActivityReport {
        +int id
        +int attendance_id
        +string report_title
        +string category
        +string reported_person
        +text description
        +text action_taken
        +double latitude
        +double longitude
        +string photo_url
        +string status_approval
        +datetime created_at
    }

    Team "1" <-- "5..6" User : Memiliki
    Team "1" <-- "*" Schedule : Ditetapkan
    Shift "1" <-- "*" Schedule : Digunakan
    PostLocation "1" <-- "*" Schedule : Ditempatkan
    User "1" <-- "*" Attendance : Melakukan
    Schedule "1" <-- "*" Attendance : Menjadi Dasar
    Attendance "1" <-- "*" LocationLog : Menghasilkan
    Attendance "1" <-- "*" ActivityReport : Mencatat
```

---

### 5.4 Entity Relationship Diagram (ERD Relasional Database)

```mermaid
erDiagram
    TEAMS ||--|{ USERS : "has members"
    TEAMS ||--|{ SCHEDULES : "assigned to"
    SHIFTS ||--|{ SCHEDULES : "defines hours"
    POST_LOCATIONS ||--|{ SCHEDULES : "specifies post"
    USERS ||--|{ ATTENDANCES : "records"
    SCHEDULES ||--|{ ATTENDANCES : "validates"
    ATTENDANCES ||--|{ LOCATION_LOGS : "tracks"
    ATTENDANCES ||--|{ ACTIVITY_REPORTS : "submits"

    TEAMS {
        int id PK
        string name "Contoh: Regu 1"
        int total_members
    }

    USERS {
        int id PK
        int team_id FK
        string nip UK
        string name
        string role "admin/kasat/anggota"
        string password
    }

    SHIFTS {
        int id PK
        string name "Pagi / Malam"
        time start_time
        time end_time
    }

    POST_LOCATIONS {
        int id PK
        string name "Pos Pendopo / Pos Mako"
        decimal latitude
        decimal longitude
        int radius_meters
    }

    SCHEDULES {
        int id PK
        int team_id FK
        int shift_id FK
        int post_location_id FK
        date work_date
    }

    ATTENDANCES {
        int id PK
        int user_id FK
        int schedule_id FK
        datetime check_in
        datetime check_out
        string status "Hadir/Terlambat"
    }

    LOCATION_LOGS {
        bigint id PK
        int attendance_id FK
        decimal latitude
        decimal longitude
        datetime recorded_at
    }

    ACTIVITY_REPORTS {
        int id PK
        int attendance_id FK
        string category
        string reported_person
        text description
        text action_taken
        string photo_path
        decimal latitude
        decimal longitude
        datetime created_at
    }
```

---

## 6. Flowchart Alur Kerja Sistem

### 6.1 Flowchart Sisi Android (Personil Satpol PP)

```mermaid
flowchart TD
    Start([Mulai]) --> Login[Login Akun Anggota]
    Login --> CheckSched{Ada Jadwal Piket Hari Ini?}
    CheckSched -- Tidak --> DisplayOff[Tampilkan: Anda Tidak Bertugas / Libur] --> EndOff([Selesai])
    CheckSched -- Ya --> CheckShift{Sesuai Jam Shift?}
    CheckShift -- Belum / Lewat --> WaitShift[Menunggu Jam Operasional Shift] --> EndOff
    CheckShift -- Sesuai --> CheckLoc{Dalam Radius Posko Pendopo/Mako?}
    
    CheckLoc -- Di Luar Radius --> DenyCheckIn[Presensi Ditolak: Di Luar Jangkauan] --> CheckLoc
    CheckLoc -- Dalam Radius --> DoCheckIn[Konfirmasi Check-in Sukses]
    
    DoCheckIn --> StartService[Aktifkan Background Location Tracking]
    
    StartService --> WorkingState{Menu Operasional}
    
    WorkingState -->|Kirim Otomatis| AutoPing[Kirim Lat-Long ke Server tiap N Menit]
    AutoPing --> WorkingState
    
    WorkingState -->|Ada Kejadian / Patroli| OpenForm[Buka Form Laporan Kegiatan]
    OpenForm --> CaptureCam[Ambil Foto Kamera Langsung + Watermark]
    CaptureCam --> FillDetails[Input: Kategori, Terlapor/Narsum, Tindakan]
    FillDetails --> SubmitRep[Kirim Laporan ke Server]
    SubmitRep --> WorkingState

    WorkingState -->|Darurat| SOSButton[Tekan Tombol SOS]
    SOSButton --> BroadcastSOS[Kirim Sinyal Bahaya + Koordinat Cepat]
    BroadcastSOS --> WorkingState
    
    WorkingState -->|Shift Selesai| DoCheckOut[Tekan Check-out Dinas]
    DoCheckOut --> StopService[Matikan Background Tracking Service]
    StopService --> End([Tugas Piket Selesai])
```

---

### 6.2 Flowchart Sisi Web Administrator (Markas & Pimpinan)

```mermaid
flowchart TD
    StartAdmin([Buka Web Admin]) --> AuthAdmin[Login Administrator / Pimpinan]
    AuthAdmin --> DashNav{Pilih Menu}

    DashNav -->|Input Penjadwalan| FormJadwal[Pilih Tanggal, Regu 1-8, Shift, Posko]
    FormJadwal --> SaveJadwal[Simpan Roster Penugasan Piket]
    SaveJadwal --> DashNav

    DashNav -->|Monitoring Live| OpenMap[Buka Peta Interaktif]
    OpenMap --> StreamGPS[Terima Posisi Anggota Aktif via WebSocket / Polling]
    StreamGPS --> RenderMarker[Tampilkan Marker Personil di Posko/Patroli]
    RenderMarker --> ClickPerson{Klik Marker Anggota?}
    ClickPerson -- Ya --> ShowTimeline[Tampilkan Linimasa Rute, Titik Singgah & Jam]
    ClickPerson -- Tidak --> StreamGPS

    DashNav -->|Kelola Laporan| ListLaporan[Buka Daftar Feed Laporan Patroli]
    ListLaporan --> DetailLapor[Periksa Foto, Bukti, Terlapor, Koordinat]
    DetailLapor --> VerifyLapor{Verifikasi Laporan}
    VerifyLapor --> Approve[Ubah Status: Disetujui / Selesai]
    VerifyLapor --> Reject[Beri Catatan Revisi / Tindak Lanjut]

    DashNav -->|Rekapitulasi SPJ| FilterData[Filter Berdasarkan Periode, Regu, Posko]
    FilterData --> GeneratePDF[Generate Dokumen Laporan Resmi PDF/Excel]
    GeneratePDF --> PrintReport([Cetak Laporan untuk Kasat / Pimpinan])
```

