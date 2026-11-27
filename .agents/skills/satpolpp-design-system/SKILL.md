---
name: satpolpp-design-system
description: Design System resmi Satpol PP untuk Admin Web (Next.js 16) dan Flutter Mobile App. Mengadopsi style modern "Shipora Logistics & Fleet Tracking" (canvas warm light, kartu putih rounded-2xl shadow-only, aksen signature Yellow/Gold CTA #FFC837 / #FACC15, peta light minimal dengan garis rute emas, timeline waypoint vertikal, dan personnel profile card).
---

# Satpol PP Design System — "Shipora Fleet & Patrol" UI Kit

Dokumen ini adalah **referensi tunggal (Single Source of Truth)** untuk arsitektur UI/UX di:
- **Admin Web** → `admin_web/` (Next.js 16 + Tailwind CSS + Leaflet.js)
- **Mobile Android App** → `mobile_app/` (Flutter 3 + Material 3 + Google Fonts Inter)

> **Inspirasi Visual:** Modern Fleet & Tracking Management System (*Shipora Style*):
> Canvas bersih off-white, kartu putih mengambang (*floating white cards*) dengan sudut membulat lebar (`16px–24px`), bayangan halus alami (*soft diffused shadows*), aksen utama **Kuning Emas / Golden Amber (`#FFC837` / `#FACC15`)** berkontras tinggi dengan teks gelap `#0F172A`, peta light-minimal dengan polyline emas cerah, dan kartu profil personil lengkap dengan chip metrik.

---

## 1. Color Tokens (Palet Warna Resmi)

| Token | Hex | Dart `Color` | Peran UI & Panduan Visual |
|:---|:---|:---|:---|
| **`primary`** | `#FFC837` / `#FACC15` | `Color(0xFFFACC15)` | **Signature CTA Button**, tombol "+ Tambah", marker patroli aktif, rute polyline |
| `primary-hover` | `#EAB308` | `Color(0xFFEAB308)` | Hover state tombol utama |
| `primary-text` | `#0F172A` | `Color(0xFF0F172A)` | Teks pada tombol kuning (kontras tinggi, jangan pakai putih!) |
| **`canvas`** | `#F8F9FA` | `Color(0xFFF8F9FA)` | **Background halaman utama (scaffold canvas)** |
| **`surface`** | `#FFFFFF` | `Color(0xFFFFFFFF)` | Background kartu, panel samping, popup info, modal |
| `surface-subtle` | `#F1F3F5` | `Color(0xFFF1F3F5)` | Background pill tab tidak aktif, input field |
| `border-subtle` | `#E2E8F0` | `Color(0xFFE2E8F0)` | Garis pemisah tipis 1px (hanya jika diperlukan) |
| **`text-heading`** | `#0F172A` | `Color(0xFF0F172A)` | Judul utama, angka metrik besar (bold 700/800) |
| `text-body` | `#475569` | `Color(0xFF475569)` | Teks deskripsi, label reguler, paragraf |
| `text-muted` | `#94A3B8` | `Color(0xFF94A3B8)` | Subtitle kecil, placeholder, timestamp |
| **`success`** | `#10B981` | `Color(0xFF10B981)` | Status "Online", "Check-in Berhasil", "Selesai Patroli" |
| `success-bg` | `#ECFDF5` | `Color(0xFFECFDF5)` | Badge background status sukses |
| **`info` / `transit`** | `#3B82F6` | `Color(0xFF3B82F6)` | Status "Sedang Patroli / In Transit", titik jarak |
| `info-bg` | `#EFF6FF` | `Color(0xFFEFF6FF)` | Badge background patroli aktif |
| **`danger` / `alert`** | `#EF4444` | `Color(0xFFEF4444)` | Status "Pelanggaran Lapangan", "SOS Emergency", drop-off |
| `danger-bg` | `#FEF2F2` | `Color(0xFFFEF2F2)` | Badge background pelanggaran / darurat |
| **`warning`** | `#F59E0B` | `Color(0xFFF59E0B)` | Status "Pending Review", "Menunggu Shift" |
| `warning-bg` | `#FFFBEB` | `Color(0xFFFFFBEB)` | Badge background pending |

---

## 2. Tipografi (Google Fonts Inter / Plus Jakarta Sans)

Gunakan **Inter** untuk keterbacaan tinggi dengan angka tabular (*tabular numbers*):

- **Display & Metrik Utama:** `text-3xl` / `32px`, font-weight `800` (bold solid)
- **H1 Judul Halaman:** `text-2xl` / `24px`, font-weight `700`
- **H2 Judul Card / Section:** `text-lg` / `18px`, font-weight `700`
- **Body Regular:** `text-sm` / `14px`, font-weight `400` / `500`, color `#475569`
- **Caption & Micro-Label:** `text-xs` / `11px - 12px`, font-weight `600`, uppercase letter-spacing

---

## 3. Radii & Shadow Scale (Bentuk & Kedalaman)

### Rounded Scale:
- **`rounded-2xl` (16px) s.d. `rounded-3xl` (24px)**: Untuk semua kartu utama (*cards*), container peta, dan modal dialog.
- **`rounded-xl` (12px)**: Untuk input box, filter button, dan container kontrol peta.
- **`rounded-full` (9999px)**: Untuk tombol CTA utama (*Yellow Pill Button*), pill tabs, chip status, dan search bar.

### Shadow-Only (Tanpa Border Gelap Kasar):
Kartu tidak menggunakan border tebal berwarna hitam. Tampilan mengambang murni diperoleh melalui *soft diffused shadow*:

```css
/* Tailwind CSS */
.shadow-soft {
  box-shadow: 0 4px 20px -2px rgba(15, 23, 42, 0.05), 0 2px 6px -1px rgba(15, 23, 42, 0.02);
}
.shadow-elevated {
  box-shadow: 0 10px 30px -4px rgba(15, 23, 42, 0.08), 0 4px 10px -2px rgba(15, 23, 42, 0.03);
}
```

```dart
// Flutter
boxShadow: [
  BoxShadow(
    color: Color(0x0D0F172A), // 5% opacity
    blurRadius: 20,
    offset: Offset(0, 4),
  ),
  BoxShadow(
    color: Color(0x050F172A), // 2% opacity
    blurRadius: 6,
    offset: Offset(0, 2),
  ),
]
```

---

## 4. Komponen Kunci Sesuai Tampilan Referensi

### 4.7 Shipora DataTable View & List Component (Sesuai Referensi Gambar)
- **Tampilan Standar Tabel**: Seluruh data list (Personil, Master Data, dsb) harus menyajikan tampilan **DataTable** elegan yang dilengkapi fitur pengalih (*View Toggle: Table ⇄ Card Grid*).
- **Struktur Tabel**:
  - Container: `bg-white rounded-3xl shadow-soft border border-slate-100/90 overflow-hidden`
  - Header: `text-[11px] font-bold text-slate-400 uppercase tracking-wider bg-slate-50/70 border-b border-slate-100`
  - Row: `hover:bg-amber-50/30 transition-colors border-b border-slate-100/80`
  - Identitas: Avatar lingkaran + Nama Tebal + NIP font mono
  - Status Badges: Pill rounded-full dengan warna pastel berkontras (Emerald / Amber / Blue / Rose)
  - Action Column: Ikon aksi WhatsApp cepat, edit, dan bagikan tautan Google Auth.

### 4.1 Tombol Utama (Signature Yellow Pill CTA)
- Background: `#FFC837` atau `#FACC15`
- Teks: `#0F172A` (Hitam pekat, semi-bold 600/700)
- Shape: `rounded-full`
- Efek Hover: Scale 1.02 + shadow hangat

```tsx
// Next.js (Tailwind)
<button className="bg-[#FFC837] hover:bg-[#FACC15] text-[#0F172A] font-bold px-6 py-2.5 rounded-full text-sm flex items-center gap-2 shadow-sm transition-all hover:scale-[1.02] active:scale-[0.98]">
  <Plus className="w-4 h-4" />
  <span>Tambah Jadwal Piket</span>
</button>
```

```dart
// Flutter
ElevatedButton(
  style: ElevatedButton.styleFrom(
    backgroundColor: const Color(0xFFFACC15),
    foregroundColor: const Color(0xFF0F172A),
    elevation: 0,
    shape: const StadiumBorder(),
    padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 14),
    textStyle: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14),
  ),
  onPressed: () {},
  child: const Text('Mulai Dinas Piket'),
)
```

---

### 4.2 Tampilan Peta Live Tracking & Polyline Emas (Image 1)
- **Basemap:** Menggunakan tile layer minimalis terang (contoh: *CartoDB Positron* atau *OpenStreetMap Fr* yang bernuansa abu-abu cerah dan bersih).
- **Garis Rute (Polyline):** Warna kuning emas terang `#F59E0B` / `#FACC15` dengan ketebalan `4px–5px` dan titik waypoint bulat.
- **Marker Personil:** Marker lingkaran kuning cerah dengan ikon kendaraan / personil, disertai pill label durasi/status mengambang (misal: `3m` atau `Sedang Patroli`).
- **Kontrol Peta Mengambang:** Tombol `+`, `-`, dan reset posisi berupa tombol putih rounded `shadow-soft` di pojok kiri peta.

---

### 4.3 Kartu Rincian Patroli & Profil Personil (Right Sidebar - Image 1)

1. **Header Keterangan Rute & Status:**
   - Judul: `Ringkasan Patroli`
   - Status Badge: Pill biru muda `Sedang Berdinas` (`bg-blue-50 text-blue-600 font-semibold`).
2. **Timeline Waypoint Vertikal Berpenanda Warna:**
   - Titik Biru: Titik Awal (Check-in Posko Pendopo/Mako) beserta jam & estimasi jarak.
   - Titik Merah: Titik Insiden / Penindakan Lapangan (Pasar Baru, Alun-Alun).
   - Titik Hijau: Titik Akhir / Selesai Dinas.
3. **Personnel Profile Card (Personil Jaga):**
   - Avatar bulat dengan status chip hijau `Online` di kanan nama.
   - Nama Personil: `Bripka Hendra` (Regu 2).
   - Baris Metrik:
     * `98%` Kepatuhan Rute
     * `★ 4.8` Performa Dinas
     * `5/5` Tilok Terpatroli
   - Kontak & No. Telepon dinas dengan ikon telepon & email.

---

### 4.4 Kartu Metrik Ringkasan & Tabel Data (Image 2)

1. **Stat Summary Cards (4 Kolom):**
   - Kartu putih `rounded-2xl`, padding `20px`, `shadow-soft`.
   - Judul metrik kecil abu-abu (`Total Personil Piket`, `Shift Berjalan`, `Tilok Terkunjungi`, `Insiden Dilaporkan`).
   - Angka besar tebal (misal: `128` atau `11 Anggota`).
   - Indikator tren di bawah angka: `↑ 12.4% vs minggu lalu` warna hijau emerald.
2. **Tabel Data Modern Bersih:**
   - Header tabel abu-abu terang dengan teks `uppercase` font 11px semi-bold.
   - Baris data lapang (*generous row padding* 14px–16px) dengan efek hover latar abu-abu halus.
   - Kolom status berbentuk pill badge lembut (*soft pastel badges*):
     * `Completed / Selesai`: Background `#ECFDF5`, Teks `#059669`
     * `In Transit / Patroli`: Background `#EFF6FF`, Teks `#2563EB`
     * `Pending Review`: Background `#FFFBEB`, Teks `#D97706`
     * `Cancelled / Ditolak`: Background `#FEF2F2`, Teks `#DC2626`

---

## 5. Implementasi Frontend Web (`admin_web`)

### Tailwind Extended Theme (`tailwind.config.ts`):
```typescript
module.exports = {
  theme: {
    extend: {
      colors: {
        canvas: '#F8F9FA',
        primary: {
          DEFAULT: '#FACC15', // Golden Yellow
          hover: '#EAB308',
          text: '#0F172A',
        },
        surface: '#FFFFFF',
      },
      borderRadius: {
        '2xl': '16px',
        '3xl': '24px',
      },
      boxShadow: {
        soft: '0 4px 20px -2px rgba(15, 23, 42, 0.05), 0 2px 6px -1px rgba(15, 23, 42, 0.02)',
        elevated: '0 10px 30px -4px rgba(15, 23, 42, 0.08), 0 4px 10px -2px rgba(15, 23, 42, 0.03)',
      }
    }
  }
}
```

---

## 6. Implementasi Mobile Flutter (`mobile_app`)

### `AppTheme.dart` (Flutter):
```dart
class AppTheme {
  static const Color canvas = Color(0xFFF8F9FA);
  static const Color surface = Color(0xFFFFFFFF);
  static const Color primary = Color(0xFFFACC15); // Vibrant Yellow
  static const Color primaryDark = Color(0xFFEAB308);
  static const Color textDark = Color(0xFF0F172A);
  static const Color textMuted = Color(0xFF64748B);

  static const Color success = Color(0xFF10B981);
  static const Color successBg = Color(0xFFECFDF5);
  static const Color info = Color(0xFF3B82F6);
  static const Color infoBg = Color(0xFFEFF6FF);
  static const Color danger = Color(0xFFEF4444);
  static const Color dangerBg = Color(0xFFFEF2F2);

  static const double radiusCard = 20.0;
  static const double radiusButton = 999.0; // Pill
}
```

---

## 7. Aturan Wajib Desain (Design Checklist)

- [x] **DILARANG** menggunakan warna dasar abu-abu gelap muram (*gloomy dark mode*) sebagai default; gunakan kanvas putih bersih `#F8F9FA` dengan kartu putih murni `#FFFFFF`.
- [x] **DILARANG** membuat tombol CTA utama berwarna biru standar biasa; gunakan **Yellow Pill `#FACC15` dengan teks `#0F172A`** yang tegas dan ramah mata.
- [x] **DILARANG** menggunakan border hitam pekat tebal pada kartu; gunakan bayangan lembut `shadow-soft`.
- [x] **WAJIB** menggunakan peta berpalet *light neutral* dengan garis rute patroli berwarna kuning emas terang.
- [x] **WAJIB** menyertakan kartu profil personil lengkap dengan avatar, chip status online hijau, dan metrik kepatuhan rute.
