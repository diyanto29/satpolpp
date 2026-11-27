# Aturan Standar UI: DataTable View & Shipora List Style

Dokumen ini adalah aturan wajib bagi AI Agent dalam mendesain dan mengimplementasikan tampilan daftar data (data list) pada **Web Administrator Satpol PP Kabupaten Indramayu** agar konsisten dengan referensi desain resmi **Shipora Logistics & Fleet Tracking**:

## 1. Mandat DataTable View
- **Tidak Hanya Card Grid**: Setiap halaman atau modul yang menampilkan daftar data (misalnya: **Data Personil**, **Roster Jadwal**, **Target Tilok**, **Laporan Lapangan**, dan **Master Data**) **WAJIB menyediakan tampilan DataTable**.
- **View Mode Switcher**: Sediakan tombol pengalih (*toggle*) antara **Table View** (ikon tabel/list) dan **Card Grid View** (ikon grid), dengan **Table View** sebagai tampilan utama/standar (*default*).

## 2. Standar Visual Shipora DataTable
Mengacu pada referensi desain resmi Shipora:
1. **Container Tabel**:
   - Background putih murni (`bg-white`), sudut membulat lebar `rounded-3xl`, bayangan halus `shadow-soft`, dan border tipis `border border-slate-100`.
   - Overflow horizontal responsif (`overflow-x-auto`) dengan scrollbar halus.
2. **Table Header (`<thead>`)**:
   - Teks kecil kapital berspasi: `text-[11px] font-bold text-slate-400 uppercase tracking-wider`.
   - Background header bersih (`bg-slate-50/60` atau transparan dengan border bawah `border-b border-slate-100`).
   - Padding kolom yang proporsional (`px-5 py-3.5`).
3. **Table Row (`<tbody> <tr>`)**:
   - Efek hover interaktif kelas atas: `hover:bg-slate-50/80 transition-colors`.
   - Border pemisah tipis antar baris (`border-b border-slate-100/70`).
   - Padding vertikal yang lega (`py-4 px-5`) agar tabel terasa modern dan tidak sesak (*breathable*).
4. **Kolom Identitas Personil / Data Utama**:
   - Menggabungkan **Avatar Inisial / Foto Bulat**, **Nama Lengkap Bold** (`text-xs sm:text-sm font-extrabold text-slate-900`), dan **Subtitle / Nomor Registrasi** (`text-[10px] sm:text-xs font-mono text-slate-400`).
5. **Status Pill Badges**:
   - Menggunakan pill rounded penuh (`rounded-full px-2.5 py-1 text-[10px] font-extrabold flex items-center gap-1.5 w-fit`).
   - Hijau Emerald (`bg-emerald-50 text-emerald-700 border border-emerald-200`) untuk status aktif / selesai / verified.
   - Amber / Gold (`bg-amber-50 text-amber-800 border border-amber-200`) untuk status menunggu / pending / in-transit.
   - Biru Laut (`bg-blue-50 text-blue-700 border border-blue-200`) untuk status patroli / bertugas.
   - Merah Rose (`bg-rose-50 text-rose-700 border border-rose-200`) untuk pelanggaran / SOS darurat / non-aktif.
6. **Kolom Aksi Cepat (*Action Buttons*)**:
   - Menyediakan ikon aksi langsung yang rapi di kolom paling kanan:
     * Tombol salin / bagikan link undangan (untuk personil)
     * Tombol WhatsApp langsung (`https://wa.me/...`)
     * Tombol edit modal
     * Tombol hapus / nonaktifkan
7. **Footer / Pagination Ringkas**:
   - Bagian bawah tabel menampilkan informasi jumlah entri (*Showing X of Y data*) dan tombol navigasi halaman atau ekspor data.

