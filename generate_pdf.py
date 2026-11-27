import os
import subprocess

html_content = """<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<title>Product Requirement Document (PRD) - Sistem Pemantauan Satpol PP</title>
<script src="file:///Users/diyanto/satpollpp/assets/mermaid.min.js"></script>
<style>
  @page {
    size: A4;
    margin: 15mm 15mm 15mm 15mm;
  }
  
  * {
    box-sizing: border-box;
  }

  body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    color: #1e293b;
    line-height: 1.6;
    font-size: 11pt;
    margin: 0;
    padding: 0;
  }

  /* Document Header / Cover Banner */
  .doc-header {
    border-bottom: 3px double #0f172a;
    padding-bottom: 15px;
    margin-bottom: 25px;
    text-align: center;
  }
  
  .badge {
    display: inline-block;
    background: #0f172a;
    color: #f8fafc;
    font-size: 9pt;
    font-weight: 700;
    padding: 3px 12px;
    border-radius: 4px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin-bottom: 8px;
  }

  h1.title {
    font-size: 18pt;
    font-weight: 800;
    color: #0f172a;
    margin: 6px 0 4px 0;
    text-transform: uppercase;
    letter-spacing: -0.3px;
  }

  .subtitle {
    font-size: 12pt;
    font-weight: 600;
    color: #b45309;
    margin-bottom: 8px;
  }

  .meta-info {
    font-size: 9pt;
    color: #64748b;
  }

  /* Headings */
  h2 {
    font-size: 13pt;
    font-weight: 700;
    color: #0f172a;
    border-bottom: 1.5px solid #cbd5e1;
    padding-bottom: 4px;
    margin-top: 24px;
    margin-bottom: 12px;
    page-break-after: avoid;
  }

  h3 {
    font-size: 11.5pt;
    font-weight: 700;
    color: #1e293b;
    margin-top: 18px;
    margin-bottom: 8px;
    page-break-after: avoid;
  }

  p {
    margin: 6px 0;
    text-align: justify;
  }

  ul, ol {
    margin: 6px 0;
    padding-left: 22px;
  }

  li {
    margin-bottom: 4px;
  }

  /* Tables */
  table {
    width: 100%;
    border-collapse: collapse;
    margin: 12px 0;
    font-size: 9.5pt;
    page-break-inside: avoid;
  }

  th, td {
    border: 1px solid #cbd5e1;
    padding: 8px 10px;
    text-align: left;
    vertical-align: top;
  }

  th {
    background-color: #f1f5f9;
    color: #0f172a;
    font-weight: 700;
  }

  tr:nth-child(even) td {
    background-color: #f8fafc;
  }

  /* Diagrams & Flowcharts */
  .diagram-wrapper {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    padding: 16px;
    margin: 16px 0 8px 0;
    page-break-inside: avoid !important;
    text-align: center;
    box-shadow: 0 1px 3px rgba(0,0,0,0.05);
  }

  .diagram-wrapper pre.mermaid {
    margin: 0;
    display: flex;
    justify-content: center;
    background: transparent;
  }

  .diagram-caption {
    font-size: 9pt;
    font-style: italic;
    color: #475569;
    text-align: center;
    margin-top: 6px;
    margin-bottom: 18px;
    page-break-before: avoid;
  }

  /* Box Highlights */
  .callout-box {
    background-color: #f8fafc;
    border-left: 4px solid #b45309;
    padding: 10px 14px;
    margin: 12px 0;
    border-radius: 0 6px 6px 0;
    font-size: 10pt;
    page-break-inside: avoid;
  }

  .callout-title {
    font-weight: 700;
    color: #b45309;
    margin-bottom: 4px;
  }

  .code-block {
    background: #0f172a;
    color: #f8fafc;
    padding: 10px 14px;
    border-radius: 6px;
    font-family: monospace;
    font-size: 8.5pt;
    white-space: pre;
    line-height: 1.4;
    overflow-x: auto;
    page-break-inside: avoid;
  }

  .page-break {
    page-break-before: always;
  }
</style>
</head>
<body>

  <!-- Header / Cover Document -->
  <div class="doc-header">
    <div class="badge">Dokumen Perancangan Skripsi / PRD</div>
    <h1 class="title">Sistem Pemantauan Penjagaan dan Laporan Kegiatan</h1>
    <div class="subtitle">Berbasis Android dan Website (Studi Kasus: Satpol PP)</div>
    <div class="meta-info">Fokus Sistem: Roster 8 Regu, Posko Pendopo & Mako, Shift Pagi/Malam, Geofencing, Real-time GPS Tracking & Linimasa Patroli</div>
  </div>

  <!-- Ringkasan Masukan Kebutuhan Pengguna -->
  <div class="callout-box" style="border-left-color: #0284c7; background-color: #f0f9ff;">
    <div class="callout-title" style="color: #0369a1;">📌 Pernyataan Kebutuhan Inti Sistem (User Requirement Statement):</div>
    <p style="margin: 4px 0; font-size: 10.5pt; font-weight: 500; color: #0f172a;">
      <i>"Check-in petugas pos piket menggunakan <b>Geofencing</b> untuk memvalidasi kehadiran sesuai jadwal shift bertugas (pagi/malam) dan <b>pemetaan titik lokasi (tilok)</b> untuk monitoring patroli. Setelah check-in berhasil, aplikasi mobile akan mengaktifkan <b>GPS tracking</b> untuk memonitoring pergerakan patroli secara real-time dan menampilkan datanya pada web administrator, serta memfasilitasi <b>pengiriman laporan foto geotagging</b> apabila ditemukan pelanggaran di lapangan."</i>
    </p>
  </div>

  <!-- BAB 1 -->
  <h2>1. Pendahuluan & Latar Belakang</h2>
  <h3>1.1 Latar Belakang Masalah</h3>
  <p>
    Satuan Polisi Pamong Praja (Satpol PP) memiliki peran krusial dalam penegakan Peraturan Daerah (Perda), pemeliharaan ketenteraman dan ketertiban umum (Trantibum), serta perlindungan masyarakat. Operasional harian Satpol PP melibatkan piket penjagaan di pos strategis (seperti <b>Pos Pendopo</b> dan <b>Pos Mako</b>) serta kegiatan <b>patroli wilayah</b> keliling kota.
  </p>
  <p>Kondisi operasional eksisting di lapangan:</p>
  <ul>
    <li>Terbagi dalam <b>8 Regu</b> operasional, di mana setiap regu beranggotakan <b>5 sampai 6 personil</b>.</li>
    <li>Rotasi dinas dibagi menjadi 2 shift kerja: <b>Shift Pagi (08:00 – 20:00)</b> dan <b>Shift Malam (20:00 – 08:00)</b>.</li>
    <li>Penempatan posko utama: <b>Pos Pendopo</b> (dengan agenda patroli cipta kondisi keliling titik rawan/tilok) dan <b>Pos Mako</b> (penjagaan markas komando dan personil siaga darurat).</li>
  </ul>
  
  <p>Permasalahan utama yang dihadapi:</p>
  <ol>
    <li><b>Validasi Keberadaan & Rute Patroli:</b> Sulit memverifikasi secara objektif apakah personil piket benar-benar berada di posko atau menyambangi titik-titik lokasi (tilok) patroli rawan, atau hanya laporan formalitas di atas kertas.</li>
    <li><b>Pelaporan Belum Terstruktur:</b> Laporan via grup pesan instan (WhatsApp) menyebabkan foto kejadian tercecer, informasi terlapor/narasumber tidak tercatat rapi, dan menyulitkan rekapitulasi Surat Pertanggungjawaban (SPJ) dinas.</li>
    <li><b>Isu Privasi dan Efisiensi Baterai:</b> Pelacakan koordinat GPS anggota tidak boleh berjalan 24 jam penuh. Pelacakan harus dibatasi secara ketat hanya pada jam shift dinas resmi saat anggota aktif melakukan piket.</li>
  </ol>

  <h3>1.2 Tujuan Sistem</h3>
  <ul>
    <li>Membangun aplikasi Android untuk anggota lapangan dengan fitur presensi geofencing posko, pelacakan posisi real-time selama dinas, dan penginputan laporan kejadian berfoto geotagging otomatis.</li>
    <li>Membangun aplikasi Web Administrator untuk markas/pimpinan yang menyajikan peta pemantauan langsung, linimasa riwayat rute patroli per tilok, pengaturan jadwal piket 8 regu, dan ekspor laporan SPJ PDF otomatis.</li>
    <li>Mewujudkan akuntabilitas, transparansi, dan kedisiplinan operasional anggota Satpol PP di lapangan.</li>
  </ul>

  <h3>1.3 Batasan Masalah (Scoping)</h3>
  <ul>
    <li>Tracking posisi GPS anggota hanya aktif ketika anggota terdaftar pada shift hari berjalan dan telah melakukan <i>check-in</i> geofencing di Pos Pendopo atau Pos Mako. Tracking otomatis nonaktif setelah <i>check-out</i> atau jam shift berakhir.</li>
    <li>Pengambilan foto dokumentasi pada aplikasi Android terkunci pada kamera langsung (in-app direct camera) guna mencegah kecurangan penggunaan foto lama dari galeri.</li>
  </ul>

  <!-- BAB 2 -->
  <h2>2. Karakteristik Pengguna (User Roles)</h2>
  <table>
    <thead>
      <tr>
        <th style="width: 20%;">Peran Pengguna</th>
        <th style="width: 15%;">Platform</th>
        <th>Hak Akses & Tanggung Jawab</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><b>Super Admin / Staf Markas</b></td>
        <td>Web Administrator</td>
        <td>Mengelola master data 8 regu, data personil, titik koordinat posko, menginput kalender jadwal piket bulanan/mingguan, serta memvalidasi laporan kegiatan yang masuk dari lapangan.</td>
      </tr>
      <tr>
        <td><b>Pimpinan / Kasatpol PP</b></td>
        <td>Web Administrator</td>
        <td>Memantau pergerakan anggota aktif di peta secara real-time, meninjau linimasa patroli, melihat metrik insiden harian, dan mencetak laporan rekapitulasi berkop resmi.</td>
      </tr>
      <tr>
        <td><b>Anggota Regu Piket</b></td>
        <td>Aplikasi Android</td>
        <td>Melakukan check-in/check-out dinas (validasi geofence), mengirim koordinat background tracking selama shift, menginput laporan insiden berfoto kamera, serta mengirim sinyal darurat (SOS).</td>
      </tr>
    </tbody>
  </table>

  <!-- BAB 3 -->
  <h2>3. Spesifikasi Fitur Utama Sistem</h2>
  <h3>3.1 Fitur Aplikasi Android (Personil Lapangan)</h3>
  <ul>
    <li><b>Validasi Jadwal & Geofencing Check-in:</b> Anggota mengecek jadwal piket hari ini. Tombol check-in hanya aktif jika anggota berada dalam radius toleransi (misal 150 meter) dari Pos Pendopo/Mako.</li>
    <li><b>Foreground Location Service:</b> Begitu check-in berhasil, service di latar belakang aktif mengirimkan lat-long secara periodik (setiap 1–3 menit) ke server tanpa terputus meskipun layar HP mati.</li>
    <li><b>Deteksi Anti-Mock Location (Fake GPS):</b> Sistem otomatis memblokir aksi presensi jika mendeteksi penggunaan aplikasi Fake GPS pihak ketiga.</li>
    <li><b>Form Pelaporan Patroli Lapangan:</b>
      <ul>
        <li>Kamera in-app langsung dengan stempel watermark otomatis (koordinat, waktu, dan nama petugas).</li>
        <li>Kategori: Patroli Rutin, Penertiban PKL, Trantibum, Miras/Asusila, Pengamanan Acara, dll.</li>
        <li>Data Pihak Terlapor / Narasumber (Nama, status pedagang/pelanggar, kontak).</li>
        <li>Uraian kronologi kejadian dan tindakan yang diambil (teguran humanis, sita barang bukti, dsb).</li>
      </ul>
    </li>
    <li><b>Tombol Darurat (SOS Button):</b> Satu sentuhan untuk memancarkan sinyal bahaya darurat ke monitor Web Admin jika anggota butuh bantuan personil tambahan di lapangan.</li>
  </ul>

  <h3>3.2 Fitur Web Administrator (Markas & Pimpinan)</h3>
  <ul>
    <li><b>Live Map Monitoring:</b> Peta interaktif menampilkan posisi seluruh personil yang sedang bertugas aktif dengan marker warna pembeda (Pos Pendopo vs Pos Mako vs Bergerak Patroli).</li>
    <li><b>Linimasa Riwayat Patroli (Tilok Waypoints):</b> Menampilkan polyline jejak rute perjalanan personil lengkap dengan daftar kronologis: jam kedatangan di setiap tilok, durasi singgah, dan pin lokasi penindakan.</li>
    <li><b>Roster Penjadwalan Piket:</b> Antarmuka kalender untuk memplot rotasi 8 regu ke Pos Pendopo dan Mako pada Shift Pagi dan Shift Malam.</li>
    <li><b>Rekapitulasi & Cetak SPJ (PDF/Excel):</b> Filter laporan berdasarkan periode, regu, atau kategori pelanggaran yang siap dicetak berkop dinas untuk laporan pertanggungjawaban ke pimpinan.</li>
  </ul>

  <div class="callout-box">
    <div class="callout-title">💡 Konsep Linimasa Tilok (Titik Lokasi) Patroli</div>
    Linimasa menyajikan rekam jejak patroli yang terverifikasi secara berurutan waktu:
    <div class="code-block">08:05 WIB  •  Check-in Dinas di Pos Pendopo (5 Personil Lengkap)
09:15 WIB  •  Tiba di Tilok 1: Alun-Alun (Patroli Cipta Kondisi - Singgah 25 Menit)
10:40 WIB  •  Laporan Penindakan di Tilok 2: Trotoar Pasar Baru (📸 Foto + Bpk. Anwar PKL)
11:30 WIB  •  Tiba di Tilok 3: Simpang Pemda (Penertiban 4 Reklame Liar)
12:15 WIB  •  Kembali Standby di Posko Pendopo</div>
  </div>

  <div class="page-break"></div>

  <!-- BAB 5: UML DIAGRAMS -->
  <h2>4. Perancangan Sistem (Diagram UML)</h2>

  <h3>4.1 Use Case Diagram</h3>
  <p>Diagram use case mendefinisikan interaksi antara aktor Admin/Pimpinan, Anggota Lapangan, dan Service Background terhadap fungsi-fungsi sistem.</p>
  <div class="diagram-wrapper">
    <pre class="mermaid">
flowchart LR
    subgraph Aktor
        Admin["Admin / Pimpinan (Web)"]
        Anggota["Anggota Piket (Android)"]
        Sistem["Sistem Background Service"]
    end

    subgraph Sistem_SatpolPP ["Sistem Pemantauan & Pelaporan Satpol PP"]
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
    </pre>
  </div>
  <div class="diagram-caption">Gambar 4.1 Use Case Diagram Sistem Pemantauan dan Laporan Kegiatan Satpol PP</div>

  <h3>4.2 Sequence Diagram: Check-in, Tracking & Pelaporan</h3>
  <p>Diagram sequence menggambarkan urutan pertukaran pesan antar objek mulai dari validasi jadwal presensi, pengiriman koordinat berkala, hingga submisi laporan kegiatan.</p>
  <div class="diagram-wrapper">
    <pre class="mermaid">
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
        B->>D: Simpan ke location_logs
        B-->>P: Broadcast WebSocket (Perbarui Marker Peta Web)
    end

    Note over A, M: Anggota Menemukan Pelanggaran di Lapangan
    A->>M: Buka Form Laporan Kegiatan
    M->>M: Ambil Foto Kamera Langsung + Watermark
    A->>M: Input Data Terlapor & Kronologi Tindakan
    A->>M: Tekan "Kirim Laporan"
    M->>B: POST /api/reports (Data + Gambar + GeoTag)
    B->>D: Simpan Laporan
    B-->>P: Notifikasi Laporan Masuk ke Web Admin
    P->>P: Review Laporan & Linimasa Rute
    </pre>
  </div>
  <div class="diagram-caption">Gambar 4.2 Sequence Diagram Alur Operasional Lapangan</div>

  <div class="page-break"></div>

  <h3>4.3 Class Diagram</h3>
  <p>Class diagram memetakan struktur kelas data backend beserta atribut dan metode operasinya.</p>
  <div class="diagram-wrapper">
    <pre class="mermaid">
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
    </pre>
  </div>
  <div class="diagram-caption">Gambar 4.3 Class Diagram Struktur Model Backend</div>

  <h3>4.4 Entity Relationship Diagram (ERD)</h3>
  <p>ERD mendokumentasikan skema relasional tabel-tabel pada basis data sistem.</p>
  <div class="diagram-wrapper">
    <pre class="mermaid">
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
        string role "admin/pimpinan/anggota"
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
        string status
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
    </pre>
  </div>
  <div class="diagram-caption">Gambar 4.4 Entity Relationship Diagram (ERD) Basis Data</div>

  <div class="page-break"></div>

  <!-- BAB 6: FLOWCHART -->
  <h2>5. Diagram Alur Sistem (Flowchart)</h2>

  <h3>5.1 Flowchart Sisi Aplikasi Android (Anggota Lapangan)</h3>
  <p>Diagram alir langkah operasional anggota: login, validasi jadwal dan geofence posko, aktivasi tracking, pembuatan laporan patroli, hingga check-out.</p>
  <div class="diagram-wrapper">
    <pre class="mermaid">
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
    </pre>
  </div>
  <div class="diagram-caption">Gambar 5.1 Flowchart Alur Aplikasi Android Petugas Piket</div>

  <div class="page-break"></div>

  <h3>5.2 Flowchart Sisi Web Administrator (Markas & Pimpinan)</h3>
  <p>Diagram alir administrator dalam mengatur jadwal piket 8 regu, memantau live map linimasa, serta memvalidasi dan mencetak rekap laporan.</p>
  <div class="diagram-wrapper">
    <pre class="mermaid">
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
    </pre>
  </div>
  <div class="diagram-caption">Gambar 5.2 Flowchart Alur Pengelolaan Web Administrator</div>

  <!-- BAB 7: MATRIKS PENGUJIAN -->
  <h2>6. Matriks Pengujian Sistem (Black Box Testing)</h2>
  <table>
    <thead>
      <tr>
        <th style="width: 5%;">No</th>
        <th style="width: 25%;">Kasus Pengujian</th>
        <th style="width: 35%;">Kondisi Masukan</th>
        <th>Hasil yang Diharapkan</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>1</td>
        <td>Uji Geofencing Presensi di Luar Radius</td>
        <td>Anggota mencoba check-in saat berada 500 meter dari Pos Pendopo</td>
        <td>Sistem menolak check-in dan menampilkan peringatan jarak melebihi batas.</td>
      </tr>
      <tr>
        <td>2</td>
        <td>Uji Geofencing Presensi di Dalam Radius</td>
        <td>Anggota berada pada jarak 50 meter dari Pos Pendopo</td>
        <td>Presensi berhasil, status dinas berubah menjadi aktif, service tracking mulai berjalan.</td>
      </tr>
      <tr>
        <td>3</td>
        <td>Uji Privasi Tracking di Luar Shift</td>
        <td>Anggota tidak memiliki jadwal piket pada hari berjalan</td>
        <td>Layar Android menampilkan status off dinas, GPS sama sekali tidak diaktifkan.</td>
      </tr>
      <tr>
        <td>4</td>
        <td>Uji Validitas Foto Kamera Langsung</td>
        <td>Anggota menekan tombol ambil dokumentasi kejadian</td>
        <td>Aplikasi langsung membuka modul kamera (tanpa opsi galeri) dan menyematkan watermark GPS.</td>
      </tr>
      <tr>
        <td>5</td>
        <td>Uji Visualisasi Linimasa Patroli</td>
        <td>Admin mengklik marker anggota yang sedang patroli di peta</td>
        <td>Web menampilkan rute polyline dan daftar linimasa urutan tilok yang telah dilalui.</td>
      </tr>
    </tbody>
  </table>

  <script>
    mermaid.initialize({
      startOnLoad: true,
      theme: 'neutral',
      fontFamily: '-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica, Arial, sans-serif',
      flowchart: { useMaxWidth: true, htmlLabels: true, curve: 'basis' },
      sequence: { useMaxWidth: true, actorMargin: 50 },
      er: { useMaxWidth: true }
    });
  </script>
</body>
</html>
"""

html_path = "/Users/diyanto/satpollpp/PRD_SISTEM_PEMANTAUAN_SATPOLPP.html"
pdf_path = "/Users/diyanto/satpollpp/PRD_SISTEM_PEMANTAUAN_SATPOLPP.pdf"

with open(html_path, "w", encoding="utf-8") as f:
    f.write(html_content)

print(f"HTML generated at {html_path}")

cmd = [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "--headless=new",
    "--disable-gpu",
    "--allow-file-access-from-files",
    "--virtual-time-budget=9000",
    "--no-pdf-header-footer",
    f"--print-to-pdf={pdf_path}",
    f"file://{html_path}"
]

print("Running Chrome headless to generate PDF...")
res = subprocess.run(cmd, capture_output=True, text=True)
print("Return code:", res.returncode)

if os.path.exists(pdf_path):
    size = os.path.getsize(pdf_path)
    print(f"SUCCESS! PDF created at {pdf_path} (Size: {size:,} bytes)")
else:
    print("FAILED to create PDF")

