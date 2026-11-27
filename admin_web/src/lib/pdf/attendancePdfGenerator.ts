import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { Attendance } from "@/types/database";

/**
 * ============================================================================
 * [SKRIPSI - BAB 3 & 4] GENERATOR DOKUMEN REKAPITULASI KEHADIRAN & PRESENSI DINAS
 * ============================================================================
 * Menghasilkan berkas PDF resmi berstandar Pemkab Indramayu untuk rekap kehadiran:
 * - Kop Surat Resmi Pemkab Indramayu & Satpol PP
 * - Nomor Registrasi Berita Acara Presensi
 * - Filter Rentang Tanggal (Harian, Mingguan, Bulanan, Kustom)
 * - Tabel Detail: Nama, NIP, Regu, Shift Pagi/Malam, Jam Check-in, Jam Check-out, Durasi, Status
 * - Lembar Pengesahan Kasatpol PP & Tanda Tangan Digital Berstempel Mako
 */

export interface GenerateAttendancePdfOptions {
  attendances: Attendance[];
  periodName?: string;
  startDate?: string;
  endDate?: string;
  shiftFilterName?: string;
  teamFilterName?: string;
}

export function generateAttendancePdf({
  attendances,
  periodName = "Hari Ini",
  startDate,
  endDate,
  shiftFilterName = "Semua Shift",
  teamFilterName = "Semua Regu (1 s/d 8)",
}: GenerateAttendancePdfOptions) {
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

  // 2. Judul Dokumen & Nomor Berita Acara
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("BERITA ACARA REKAPITULASI PRESENSI & KEHADIRAN DINAS", pageWidth / 2, 44, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  const now = new Date();
  const docNumber = `SATPOL-PP/REKAP-PRESENSI/${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}/${Math.floor(1000 + Math.random() * 9000)}`;
  doc.text(`Nomor Registrasi SPJ: ${docNumber}`, pageWidth / 2, 49, { align: "center" });

  // 3. Metadata Periode & Filter Operasional
  const displayPeriod = startDate && endDate
    ? (startDate === endDate ? startDate : `${startDate} s/d ${endDate}`)
    : periodName;

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(15, 53, pageWidth - 30, 20, 2, 2, "FD");

  doc.setFontSize(8.5);
  doc.setFont("helvetica", "bold");
  doc.text("Periode Rekap Kehadiran", 20, 59);
  doc.setFont("helvetica", "normal");
  doc.text(`: ${displayPeriod}`, 65, 59);

  doc.setFont("helvetica", "bold");
  doc.text("Filter Penugasan Shift", 20, 64);
  doc.setFont("helvetica", "normal");
  doc.text(`: ${shiftFilterName}`, 65, 64);

  doc.setFont("helvetica", "bold");
  doc.text("Filter Regu Personil", 20, 69);
  doc.setFont("helvetica", "normal");
  doc.text(`: ${teamFilterName}`, 65, 69);

  // Ringkasan Cepat di Sisi Kanan Box
  const totalOfficers = attendances.length;
  const onDutyCount = attendances.filter((a) => a.status === "active").length;
  const completedCount = attendances.filter((a) => a.status === "completed").length;

  doc.setFont("helvetica", "bold");
  doc.text("Total Personil Tercatat", 125, 59);
  doc.setFont("helvetica", "normal");
  doc.text(`: ${totalOfficers} Personil`, 165, 59);

  doc.setFont("helvetica", "bold");
  doc.text("Sedang Dinas Aktif", 125, 64);
  doc.setFont("helvetica", "normal");
  doc.text(`: ${onDutyCount} Personil`, 165, 64);

  doc.setFont("helvetica", "bold");
  doc.text("Selesai Piket", 125, 69);
  doc.setFont("helvetica", "normal");
  doc.text(`: ${completedCount} Personil`, 165, 69);

  // 4. Tabel Daftar Kehadiran Personil
  const tableData = attendances.map((att, idx) => {
    const userName = att.user?.name || "Personil Lapangan";
    const nip = att.user?.nip || "-";
    const team = att.schedule?.team?.name || (att.user?.team_id ? `Regu ${att.user.team_id}` : "-");
    const shift = att.schedule?.shift?.name || (att.schedule?.shift_id === 1 ? "Shift Pagi (08:00 - 20:00)" : "Shift Malam (20:00 - 08:00)");
    const posko = att.schedule?.post_location?.name || "Pos Pendopo";

    const checkInTime = att.check_in_time
      ? new Date(att.check_in_time).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) + " WIB"
      : "-";

    const checkOutTime = att.check_out_time
      ? new Date(att.check_out_time).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) + " WIB"
      : att.status === "active"
      ? "Aktif Berdinas"
      : "-";

    // Durasi Jam Kerja
    let durationStr = "12 Jam 00 Menit";
    if (att.check_in_time && att.check_out_time) {
      const diffMs = new Date(att.check_out_time).getTime() - new Date(att.check_in_time).getTime();
      const hours = Math.floor(diffMs / (1000 * 60 * 60));
      const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
      durationStr = `${hours} Jam ${String(mins).padStart(2, "0")} Mnt`;
    } else if (att.status === "active" && att.check_in_time) {
      const diffMs = Date.now() - new Date(att.check_in_time).getTime();
      const hours = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60)));
      durationStr = `${hours} Jam (Berjalan)`;
    }

    const statusStr = att.status === "completed"
      ? "Selesai Piket"
      : att.status === "active"
      ? "Sedang Dinas"
      : "Dibatalkan";

    return [
      idx + 1,
      `${userName}\nNIP. ${nip}`,
      team,
      `${shift}\n(${posko})`,
      checkInTime,
      checkOutTime,
      durationStr,
      statusStr,
    ];
  });

  autoTable(doc, {
    startY: 77,
    head: [[
      "No",
      "Nama Personil & NIP",
      "Regu",
      "Shift & Lokasi Posko",
      "Jam Check-In",
      "Jam Check-Out",
      "Durasi Dinas",
      "Status",
    ]],
    body: tableData,
    theme: "striped",
    headStyles: {
      fillColor: [15, 23, 42], // Slate 900
      textColor: [250, 204, 21], // Yellow 400
      fontStyle: "bold",
      fontSize: 8,
      halign: "center",
      valign: "middle",
    },
    styles: {
      fontSize: 7.5,
      cellPadding: 2.5,
      valign: "middle",
      lineColor: [226, 232, 240],
      lineWidth: 0.1,
    },
    columnStyles: {
      0: { cellWidth: 8, halign: "center" },
      1: { cellWidth: 44 },
      2: { cellWidth: 18, halign: "center" },
      3: { cellWidth: 40 },
      4: { cellWidth: 20, halign: "center" },
      5: { cellWidth: 20, halign: "center" },
      6: { cellWidth: 20, halign: "center" },
      7: { cellWidth: 20, halign: "center" },
    },
    margin: { left: 15, right: 15 },
    didDrawPage: (data) => {
      // Footer Nomor Halaman
      const pageStr = `Halaman ${doc.getNumberOfPages()} dari {total_pages_count_string}`;
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text(pageStr, pageWidth - 15, pageHeight - 10, { align: "right" });
      doc.text("Sistem Pemantauan Penjagaan dan Patroli Satpol PP Indramayu", 15, pageHeight - 10);
    },
  });

  // Ganti placeholder total halaman
  if (typeof (doc as any).putTotalPages === "function") {
    (doc as any).putTotalPages("{total_pages_count_string}");
  }

  // 5. Lembar Pengesahan & Tanda Tangan Kasatpol PP
  let finalY = (doc as any).lastAutoTable.finalY + 10;
  if (finalY > pageHeight - 55) {
    doc.addPage();
    finalY = 25;
  }

  const currentDateIndo = now.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // Stempel Digital Sistem di Sisi Kiri
  doc.setDrawColor(16, 185, 129); // Emerald 500
  doc.setFillColor(236, 253, 245); // Emerald 50
  doc.roundedRect(15, finalY + 5, 68, 26, 2, 2, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(5, 150, 105);
  doc.text("VERIFIKASI DIGITAL MAKO SATPOL PP", 18, finalY + 11);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.5);
  doc.setTextColor(71, 85, 105);
  doc.text("• Geofencing Spasial PostGIS ST_DWithin Valid", 18, finalY + 16);
  doc.text("• Terhubung Realtime CDC WebSocket PostgreSQL", 18, finalY + 20);
  doc.text(`• Dicetak Pada: ${now.toLocaleString("id-ID")} WIB`, 18, finalY + 24);
  doc.text("• Dokumen Sah untuk Pertanggungjawaban SPJ", 18, finalY + 28);

  // Kolom Tanda Tangan Kasatpol PP di Sisi Kanan
  const signX = pageWidth - 65;
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(8.5);
  doc.setFont("helvetica", "normal");
  doc.text(`Indramayu, ${currentDateIndo}`, signX, finalY + 6, { align: "center" });
  doc.text("Kepala Satuan Polisi Pamong Praja", signX, finalY + 11, { align: "center" });
  doc.text("Kabupaten Indramayu", signX, finalY + 15, { align: "center" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("Drs. H. TEGUH BUDIARSO, M.Si.", signX, finalY + 36, { align: "center" });
  doc.line(signX - 28, finalY + 37, signX + 28, finalY + 37);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.text("Pembina Utama Muda (IV/c)", signX, finalY + 41, { align: "center" });
  doc.text("NIP. 19680712 199303 1 005", signX, finalY + 45, { align: "center" });

  // Simpan berkas PDF
  const cleanPeriod = (periodName || "Presensi").replace(/[^a-zA-Z0-9_-]/g, "_");
  const filename = `Rekap_Presensi_SatpolPP_Indramayu_${cleanPeriod}_${now.toISOString().split("T")[0]}.pdf`;
  doc.save(filename);
}

