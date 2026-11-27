import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { Schedule, ActivityReport } from "@/types/database";

/**
 * ============================================================================
 * [SKRIPSI - BAB 3 & 4] GENERATOR DOKUMEN SPJ DINAS BERDASARKAN PERIODE
 * ============================================================================
 * Menghasilkan berkas Surat Pertanggungjawaban (SPJ) resmi berstandar Pemkab Indramayu
 * untuk periode fleksibel: Harian, Bulanan, Triwulan (3 Bulanan), maupun Rentang Kustom.
 */
export interface GenerateSpjPdfOptions {
  schedules: Schedule[];
  reports?: ActivityReport[];
  periodName?: string;
  startDate?: string;
  endDate?: string;
  teamFilterName?: string;
}

export function generateSpjPdf({
  schedules,
  reports = [],
  periodName = "Bulan Berjalan 2026",
  startDate,
  endDate,
  teamFilterName = "Semua Regu (1 s/d 8)",
}: GenerateSpjPdfOptions) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // 1. Kop Surat Resmi Pemerintah Kabupaten Indramayu
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("PEMERINTAH KABUPATEN INDRAMAYU", pageWidth / 2, 17, { align: "center" });

  doc.setFontSize(15);
  doc.text("SATUAN POLISI PAMONG PRAJA (SATPOL PP)", pageWidth / 2, 23, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.text("Jl. RA Kartini No. 15, Margadadi, Kec. Indramayu, Kabupaten Indramayu, Jawa Barat 45211", pageWidth / 2, 28, { align: "center" });
  doc.text("Laman Resmi: satpolpp.indramayukab.go.id • Posko Siaga Trantibum: (0234) 272110", pageWidth / 2, 32, { align: "center" });

  // Double horizontal rule (Garis Ganda Kop Dinas)
  doc.setLineWidth(0.8);
  doc.line(15, 35, pageWidth - 15, 35);
  doc.setLineWidth(0.3);
  doc.line(15, 36.2, pageWidth - 15, 36.2);

  // 2. Judul Dokumen SPJ & Nomor Berita Acara
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("SURAT PERTANGGUNGJAWABAN (SPJ) PELAKSANAAN PIKET DAN PATROLI", pageWidth / 2, 44, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  const currentYear = new Date().getFullYear();
  doc.text(`Nomor: 300 / 084 / SATPOLPP / ${currentYear}   |   Periode Laporan: ${periodName}`, pageWidth / 2, 49, { align: "center" });

  // 3. Ringkasan Eksekutif Periode (Executive Period Summary Box)
  doc.setFillColor(248, 249, 250);
  doc.roundedRect(15, 53, pageWidth - 30, 20, 2, 2, "F");
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(15, 53, pageWidth - 30, 20, 2, 2, "D");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text("RINGKASAN AUDIT KINERJA DAN PERTANGGUNGJAWABAN DINAS:", 20, 59);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  const totalSchedules = schedules.length;
  const totalReports = reports.length;
  const verifiedReports = reports.filter((r) => r.status === "verified").length;
  const dateRangeText = startDate && endDate ? `${startDate} s/d ${endDate}` : periodName;

  doc.text(`• Rentang Waktu Pemeriksaan : ${dateRangeText}`, 20, 64);
  doc.text(`• Cakupan Pasukan Operasional: ${teamFilterName}`, 20, 69);

  const rightColInfo = pageWidth / 2 + 10;
  doc.text(`• Total Jadwal Roster Piket : ${totalSchedules} Sesi Dinas Terlaksana`, rightColInfo, 64);
  doc.text(`• Total Giat Penindakan Tilok: ${totalReports} Insiden (${verifiedReports} Terverifikasi SPJ)`, rightColInfo, 69);

  // 4. Dasar Hukum
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text("Dasar: Peraturan Daerah Kabupaten Indramayu No. 07 Tahun 2020 tentang Penyelenggaraan Ketenteraman,", 15, 78);
  doc.text("Ketertiban Umum dan Perlindungan Masyarakat (Trantibumlinmas).", 15, 82);

  let currentY = 86;

  // 5. Tabel 1: Roster Penugasan Piket & Posko 8 Regu
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text("I. REKAPITULASI ROSTER JADWAL PIKET DAN PENUGASAN REGU", 15, currentY);
  currentY += 4;

  const scheduleRows = schedules.slice(0, 40).map((s, idx) => [
    (idx + 1).toString(),
    s.schedule_date,
    s.team?.name || `Regu ${s.team_id}`,
    `${s.shift?.name || "Shift"} (${s.shift?.start_time || "08:00"} - ${s.shift?.end_time || "20:00"})`,
    s.post_location?.name || "Pos Dinas",
    s.notes || "Patroli cipta kondisi wilayah kota",
    "Terlaksana (Valid)",
  ]);

  autoTable(doc, {
    startY: currentY,
    head: [["No", "Tanggal", "Regu", "Shift Dinas", "Posko Penempatan", "Rute / Keterangan", "Status"]],
    body: scheduleRows,
    theme: "striped",
    styles: { fontSize: 7.5, cellPadding: 2 },
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255], fontStyle: "bold" },
    alternateRowStyles: { fillColor: [248, 249, 250] },
    margin: { left: 15, right: 15 },
  });

  currentY = (doc as any).lastAutoTable.finalY + 8;

  // 6. Tabel 2: Rekapitulasi Giat Penindakan Lapangan
  if (reports && reports.length > 0) {
    if (currentY > pageHeight - 60) {
      doc.addPage();
      currentY = 20;
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text("II. REKAPITULASI PENINDAKAN PELANGGARAN TRANTIBUM (TILOK INDRAMAYU)", 15, currentY);
    currentY += 4;

    const reportRows = reports.slice(0, 40).map((r, idx) => [
      (idx + 1).toString(),
      new Date(r.created_at).toLocaleDateString("id-ID"),
      r.location_name || "Tilok Indramayu",
      r.category.replace("_", " ").toUpperCase(),
      r.reported_person || "-",
      r.action_taken || "-",
      r.status === "verified" ? "Terverifikasi" : "Pending",
    ]);

    autoTable(doc, {
      startY: currentY,
      head: [["No", "Tanggal", "Lokasi Tilok", "Kategori", "Terlapor", "Tindakan Yang Diambil", "Status"]],
      body: reportRows,
      theme: "striped",
      styles: { fontSize: 7.5, cellPadding: 2 },
      headStyles: { fillColor: [250, 204, 21], textColor: [15, 23, 42], fontStyle: "bold" },
      margin: { left: 15, right: 15 },
    });

    currentY = (doc as any).lastAutoTable.finalY + 10;
  }

  // 7. Cek ruang untuk lembar pengesahan tanda tangan
  if (currentY > pageHeight - 55) {
    doc.addPage();
    currentY = 25;
  }

  // 8. Bagian Tanda Tangan Pejabat Satpol PP Indramayu
  doc.setFontSize(8.5);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(15, 23, 42);

  const signDate = new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const rightColX = pageWidth - 78;
  doc.text(`Indramayu, ${signDate}`, rightColX, currentY);
  doc.text("Mengetahui,", rightColX, currentY + 4);
  doc.text("Kepala Satpol PP Kab. Indramayu,", rightColX, currentY + 8);

  doc.text("Disusun Oleh,", 20, currentY + 4);
  doc.text("Komandan Mako Satpol PP,", 20, currentY + 8);

  currentY += 26;

  // Nama Pejabat & NIP
  doc.setFont("helvetica", "bold");
  doc.text("Drs. H. KASATPOL PP, M.Si", rightColX, currentY);
  doc.setFont("helvetica", "normal");
  doc.text("NIP. 19750505 200003 1 002", rightColX, currentY + 4);

  doc.setFont("helvetica", "bold");
  doc.text("KOMANDAN MAKO INDRAMAYU", 20, currentY);
  doc.setFont("helvetica", "normal");
  doc.text("NIP. 19800101 200501 1 001", 20, currentY + 4);

  // Footer penomoran halaman pada seluruh lembar
  const pageCount = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(7.5);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(148, 163, 184);
    doc.text(
      `Dokumen SPJ Resmi Satpol PP Kab. Indramayu • Periode: ${periodName} • Halaman ${i} dari ${pageCount}`,
      pageWidth / 2,
      pageHeight - 8,
      { align: "center" }
    );
  }

  // Simpan / Unduh Berkas PDF
  const cleanPeriod = periodName.replace(/[^a-zA-Z0-9_-]/g, "_");
  const filename = `SPJ_SatpolPP_Indramayu_${cleanPeriod}.pdf`;
  doc.save(filename);
}
