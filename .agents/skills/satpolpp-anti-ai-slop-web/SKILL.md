---
name: satpolpp-anti-ai-slop-web
description: Panduan standar frontend bebas "AI Slop" untuk Satpol PP Admin Web (Next.js 16, React 19, Tailwind CSS). Mengadopsi sistem animasi interaktif kelas atas standar crm_worrie (spring physics, card lift, modal pop, horizontal table row nudge, chart sweep) dan desain Shipora Logistics (canvas #F8F9FA, Yellow CTA #FACC15, floating cards shadow-soft).
---

# Anti-AI-Slop & Interactive Animation Standard — Satpol PP Admin Web

Dokumen skill ini mendefinisikan standar mutu tinggi untuk frontend **Admin Web Satpol PP** (`/admin_web`), terinspirasi dari arsitektur animasi **crm_worrie** dan estetika **Shipora Fleet Tracking**.

---

## 1. Standar Animasi & Transisi Interaktif (crm_worrie Standard)

Semua halaman dan komponen interaktif **wajib kaya akan animasi halus (*spring physics*)**, bukan tampilan kaku statis:

### A. Animasi Masuk & Transisi Elemen
1. **`animate-card-slide`**: Setiap kartu ringkasan metrik dan container informasi muncul dengan efek geser lembut ke atas dengan *staggered delay* (`style={{ animationDelay: `${index * 60}ms` }}`).
2. **`animate-modal-pop`**: Modal dialog (seperti form input jadwal atau popup detail tilok) muncul dengan efek pop pegas:
   ```css
   @keyframes modalPopIn {
     0% { opacity: 0; transform: scale(0.92) translateY(20px); }
     60% { opacity: 1; transform: scale(1.015) translateY(-3px); }
     100% { opacity: 1; transform: scale(1) translateY(0); }
   }
   ```
3. **`animate-backdrop-in`**: Latar belakang modal menggelap dengan efek transisi blur (`backdrop-filter: blur(8px)`).
4. **`animate-pulse-glow`**: Marker patroli aktif dan indikator live tracking di peta berkedip halus dengan cincin cahaya emas/hijau (`box-shadow: 0 0 0 8px rgba(250, 204, 21, 0)`).

### B. Interaksi Hover & Sentuhan (*Tactile Feel*)
1. **`.interactive-card`**: Kartu metrik dan kartu tilok terangkat secara halus saat disentuh kursor:
   ```css
   .interactive-card {
     transition: transform 0.22s cubic-bezier(0.16, 1, 0.3, 1),
                 box-shadow 0.22s cubic-bezier(0.16, 1, 0.3, 1);
   }
   .interactive-card:hover {
     transform: translateY(-3px) scale(1.008);
     box-shadow: 0 12px 28px -6px rgba(15, 23, 42, 0.08), 0 4px 12px -2px rgba(15, 23, 42, 0.03);
   }
   .interactive-card:active {
     transform: translateY(-1px) scale(0.995);
   }
   ```
2. **`.table-row-standard`**: Setiap baris tabel jadwal atau laporan insiden bergeser 4px ke kanan saat di-hover dengan aksen warna halus:
   ```css
   .table-row-standard {
     transition: all 0.18s cubic-bezier(0.16, 1, 0.3, 1);
     cursor: pointer;
   }
   .table-row-standard:hover {
     background-color: rgba(254, 240, 138, 0.15); /* Yellow soft tint */
     transform: translateX(4px);
   }
   ```

---

## 2. Definisi & Pantangan "AI Slop" di Admin Web

| Karakteristik "AI Slop" (DILARANG) | Standar Satpol PP Production (WAJIB) |
|---|---|
| Memakai warna ungu/indigo/biru tua klise bawaan template bot | Gunakan kanvas warm light `#F8F9FA` dengan aksen **Kuning Emas `#FACC15`** dan teks `#0F172A` |
| Kartu kaku tanpa animasi atau hover state mati | Wajib gunakan kelas `.interactive-card` dan transisi `cubic-bezier(0.16, 1, 0.3, 1)` |
| Modal muncul seketika secara mendadak tanpa kurva fisika | Gunakan `.animate-modal-pop` dan `.animate-backdrop-in` |
| Peta statis tanpa indikator live sync yang bergerak | Peta menampilkan rute polyline emas berdenyut dan marker personil dengan pill ETA dinamis |
| Tabel tanpa empty state atau skeleton loading | Sediakan skeleton shimmer saat fetch Supabase dan empty state grafis informatif |

---

## 3. Checklist Sebelum Deploy Komponen

- [ ] Apakah kartu menggunakan `shadow-soft` dan `rounded-2xl` / `rounded-3xl`?
- [ ] Apakah tombol CTA menggunakan pill shape dengan warna kuning `#FACC15` dan teks hitam `#0F172A`?
- [ ] Apakah transisi modal dan dialog menggunakan animasi pegas `animate-modal-pop`?
- [ ] Apakah baris tabel merespons hover kursor dengan `table-row-standard`?
