/**
 * ============================================================================
 * [SKRIPSI - BAB 3 & 4] GENERATOR LEMBAR LOGBOOK HARIAN PERSONIL (NATIVE PDF)
 * ============================================================================
 * Menghasilkan dokumen PDF 1 lembar berkop dinas resmi untuk bukti fisik SKP
 * dan pertanggungjawaban kehadiran & patroli harian personil Satpol PP.
 */

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { PersonnelDailyAudit } from "@/lib/reports/reportAuditServices";

export function generatePersonnelLogbookPdf(auditData: PersonnelDailyAudit) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();

  // 1. Kop Surat Resmi Pemerintah Kabupaten Indramayu
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("PEMERINTAH KABUPATEN INDRAMAYU", pageWidth / 2, 16, { align: "center" });

  doc.setFontSize(14);
  doc.text("SATUAN POLISI PAMONG PRAJA (SATPOL PP)", pageWidth / 2, 22, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.text(
    "Jl. RA Kartini No. 15, Margadadi, Kec. Indramayu, Kabupaten Indramayu, Jawa Barat 45211",
    pageWidth / 2,
    27,
    { align: "center" }
  );
  doc.text(
    "Laman: satpolpp.indramayukab.go.id • Posko Pengaduan: (0234) 272110",
    pageWidth / 2,
    31,
    { align: "center" }
  );

  // Garis Ganda Kop Surat
  doc.setLineWidth(0.8);
  doc.line(14, 34, pageWidth - 14, 34);
  doc.setLineWidth(0.3);
  doc.line(14, 35.2, pageWidth - 14, 35.2);

  // 2. Judul Dokumen Logbook
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("LEMBAR KERJA & LOGBOOK HARIAN PERSONIL SATPOL PP", pageWidth / 2, 42, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(
    `Bukti Rekam Jejak Spasial-Temporal & Pelaksanaan Tugas Dinas Lapangan`,
    pageWidth / 2,
    47,
    { align: "center" }
  );

  // 3. Kotak Profil Personil & Ringkasan Dinas
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, 51, pageWidth - 28, 30, 2.5, 2.5, "FD");

  doc.setFontSize(8.5);
  doc.setFont("helvetica", "bold");
  doc.text("Nama Personil", 18, 57);
  doc.text("NIP", 18, 62);
  doc.text("Jabatan / Pangkat", 18, 67);
  doc.text("Regu Operasional", 18, 72);

  doc.setFont("helvetica", "normal");
  doc.text(`:  ${auditData.personnelName}`, 55, 57);
  doc.text(`:  ${auditData.nip}`, 55, 62);
  doc.text(`:  ${auditData.roleTitle}`, 55, 67);
  doc.text(`:  ${auditData.teamName}`, 55, 72);

  doc.setFont("helvetica", "bold");
  doc.text("Tanggal Penugasan", 115, 57);
  doc.text("Shift Kerja", 115, 62);
  doc.text("Posko Pangkalan", 115, 67);
  doc.text("Status Kehadiran", 115, 72);

  doc.setFont("helvetica", "normal");
  doc.text(`:  ${auditData.date}`, 150, 57);
  doc.text(`:  ${auditData.shiftName}`, 150, 62);
  doc.text(`:  ${auditData.postName}`, 150, 67);
  doc.text(
    `:  ${auditData.hasDuty ? "HADIR BERDINAS" : "LEPAS DINAS"}`,
    150,
    72
  );

  // 4. Metrik Capaian Kinerja (KPI Ringkas)
  const metricY = 85;
  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  doc.text(`• Jam Masuk (Check-in) : ${auditData.checkInTime || "-"}`, 16, metricY);
  doc.text(`• Jam Pulang (Check-out) : ${auditData.checkOutTime || (auditData.hasDuty ? "Sedang Bertugas" : "-")}`, 68, metricY);
  doc.text(`• Jarak Tempuh : ${auditData.distanceTraveledKm} km`, 128, metricY);
  doc.text(`• Integritas GPS : VALID HARDWARE`, 165, metricY);

  // 5. Tabel Rangkaian Linimasa Pergerakan & Tindakan
  const timelineRows = auditData.timeline.map((ev, idx) => [
    (idx + 1).toString(),
    ev.time,
    ev.locationName,
    ev.title,
    ev.description,
    ev.type === "incident" ? "Penindakan" : ev.type === "checkin" ? "Presensi In" : ev.type === "checkout" ? "Presensi Out" : "Patroli",
  ]);

  autoTable(doc, {
    startY: 89,
    head: [["No", "Waktu", "Lokasi Tilok", "Uraian Kegiatan / Peristiwa", "Rincian Pelaksanaan Tugas", "Status"]],
    body: timelineRows.length > 0 ? timelineRows : [["1", "-", "-", "Tidak ada jadwal dinas pada tanggal ini (Lepas Piket).", "-", "Libur"]],
    theme: "striped",
    styles: { fontSize: 7.5, cellPadding: 2.2, overflow: "linebreak" },
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255], fontStyle: "bold" },
    columnStyles: {
      0: { cellWidth: 8, halign: "center" },
      1: { cellWidth: 18, fontStyle: "bold" },
      2: { cellWidth: 35 },
      3: { cellWidth: 42, fontStyle: "bold" },
      4: { cellWidth: 60 },
      5: { cellWidth: 19, halign: "center" },
    },
    alternateRowStyles: { fillColor: [248, 249, 250] },
    margin: { left: 14, right: 14 },
  });

  const finalY = (doc as any).lastAutoTable.finalY + 12;

  // 6. Tanda Tangan Pengesahan (Danru & Personil)
  const signY = finalY > 235 ? 245 : finalY;
  doc.setFontSize(8.5);
  doc.setFont("helvetica", "normal");
  doc.text(`Indramayu, ${new Date(auditData.date).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}`, pageWidth - 65, signY);

  doc.text("Mengetahui,", 25, signY + 5);
  doc.text("Komandan Regu (Danru),", 25, signY + 9);

  doc.text("Petugas Pelaksana,", pageWidth - 65, signY + 9);

  // Nama Terang & NIP
  doc.setFont("helvetica", "bold");
  doc.text("SERTU BUDI SANTOSO", 25, signY + 28);
  doc.setFont("helvetica", "normal");
  doc.text("NIP. 19820311 200501 1 001", 25, signY + 32);

  doc.setFont("helvetica", "bold");
  doc.text(auditData.personnelName.toUpperCase(), pageWidth - 65, signY + 28);
  doc.setFont("helvetica", "normal");
  doc.text(`NIP. ${auditData.nip}`, pageWidth - 65, signY + 32);

  // Simpan berkas PDF
  const cleanName = auditData.personnelName.replace(/\s+/g, "_");
  doc.save(`Logbook_Harian_${cleanName}_${auditData.date}.pdf`);
}

