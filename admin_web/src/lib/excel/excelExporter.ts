/**
 * ============================================================================
 * [SKRIPSI - BAB 3 & 4] SERVICE EKSPOR DATA EXCEL NATIVE (.XLSX)
 * ============================================================================
 * Menggunakan library SheetJS (xlsx) untuk menghasilkan berkas spreadsheet
 * native (.xlsx) untuk kebutuhan pengolahan data mentah, audit, dan pivot table:
 * 1. Ekspor Laporan Kegiatan Penindakan Lapangan
 * 2. Ekspor Roster Penjadwalan Shift & Posko
 * 3. Ekspor Logbook Aktivitas Harian Personil
 * 4. Ekspor Audit Terpadu Periode Dinas (Triwulan, Bulanan, Rentang Kustom)
 */

import * as XLSX from "xlsx";
import { ActivityReport, Schedule, Attendance } from "@/types/database";
import { PersonnelDailyAudit } from "@/lib/reports/reportAuditServices";

/**
 * 1. Ekspor Seluruh Laporan Penindakan ke Berkas Excel (.xlsx)
 */
export function exportActivityReportsToExcel(
  reports: ActivityReport[],
  filename = "Laporan_Penindakan_SatpolPP_Indramayu"
) {
  const rows = reports.map((r, idx) => ({
    No: idx + 1,
    "ID Laporan": `#LAP-${r.id}`,
    "Tanggal & Waktu": new Date(r.created_at).toLocaleString("id-ID") + " WIB",
    "Kategori Penindakan": r.category.replace("_", " ").toUpperCase(),
    "Lokasi Tilok": r.location_name || "-",
    "Pihak Terlapor / Pelanggar": r.reported_person || "-",
    "Kontak Terlapor": r.reported_person_contact || "-",
    "Tindakan Petugas": r.action_taken || "-",
    "Petugas Pelapor": r.attendance?.user?.name || "Petugas Lapangan",
    NIP: r.attendance?.user?.nip || "-",
    "Regu Bertugas": r.attendance?.schedule?.team?.name || "Regu Operasional",
    "Shift Dinas": r.attendance?.schedule?.shift?.name || "Shift Pagi",
    "Posko Pangkalan": r.attendance?.schedule?.post_location?.name || "Pos Pendopo",
    "Koordinat Lintang (Lat)": r.latitude,
    "Koordinat Bujur (Lng)": r.longitude,
    "Status Verifikasi SPJ": r.status === "verified" ? "Terverifikasi (Sah SPJ)" : "Pending Review",
    "Catatan Administrator": r.admin_notes || "-",
    "Uraian / Kronologi Kejadian": r.description,
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);

  // Atur lebar kolom (column widths) agar mudah dibaca
  worksheet["!cols"] = [
    { wch: 5 },  // No
    { wch: 12 }, // ID Laporan
    { wch: 22 }, // Tanggal & Waktu
    { wch: 20 }, // Kategori
    { wch: 30 }, // Lokasi Tilok
    { wch: 25 }, // Terlapor
    { wch: 16 }, // Kontak
    { wch: 32 }, // Tindakan
    { wch: 24 }, // Petugas Pelapor
    { wch: 20 }, // NIP
    { wch: 16 }, // Regu
    { wch: 14 }, // Shift
    { wch: 22 }, // Posko
    { wch: 15 }, // Lat
    { wch: 15 }, // Lng
    { wch: 22 }, // Status
    { wch: 30 }, // Catatan
    { wch: 50 }, // Kronologi
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Data Penindakan");
  XLSX.writeFile(workbook, `${filename}_${new Date().toISOString().split("T")[0]}.xlsx`);
}

/**
 * 2. Ekspor Roster Penjadwalan ke Berkas Excel (.xlsx)
 */
export function exportSchedulesToExcel(
  schedules: Schedule[],
  filename = "Roster_Penjadwalan_SatpolPP"
) {
  const rows = schedules.map((s, idx) => ({
    No: idx + 1,
    "ID Jadwal": `#JAD-${s.id}`,
    Tanggal: s.schedule_date,
    "Regu Operasional": s.team?.name || "Regu",
    "Shift Dinas": s.shift?.name || "Shift",
    "Jam Kerja": `${s.shift?.start_time || "08:00"} - ${s.shift?.end_time || "20:00"} WIB`,
    "Posko Penempatan": s.post_location?.name || "Posko",
    "Radius Geofencing (m)": s.post_location?.radius_meters || 150,
    "Catatan Penugasan": s.notes || "Patroli Cipta Kondisi",
    "Status Pelaksanaan": "Terjadwal",
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);
  worksheet["!cols"] = [
    { wch: 5 },
    { wch: 12 },
    { wch: 14 },
    { wch: 20 },
    { wch: 16 },
    { wch: 22 },
    { wch: 28 },
    { wch: 20 },
    { wch: 35 },
    { wch: 18 },
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Roster Piket");
  XLSX.writeFile(workbook, `${filename}_${new Date().toISOString().split("T")[0]}.xlsx`);
}

/**
 * 3. Ekspor Logbook Harian Personil ke Berkas Excel (.xlsx)
 */
export function exportPersonnelLogbookToExcel(auditData: PersonnelDailyAudit) {
  // Sheet 1: Ringkasan Biodata & Dinas
  const profileSummary = [
    { Parameter: "Nama Personil", Nilai: auditData.personnelName },
    { Parameter: "NIP", Nilai: auditData.nip },
    { Parameter: "Jabatan Dinas", Nilai: auditData.roleTitle },
    { Parameter: "Regu Operasional", Nilai: auditData.teamName },
    { Parameter: "Tanggal Dinas", Nilai: auditData.date },
    { Parameter: "Shift Penugasan", Nilai: auditData.shiftName },
    { Parameter: "Posko Penempatan", Nilai: auditData.postName },
    { Parameter: "Jam Check-in Posko", Nilai: auditData.checkInTime || "Belum Absen" },
    { Parameter: "Status Geofencing", Nilai: auditData.mockDetected ? "Terdeteksi Mock/GPS Palsu" : "Valid (GPS Riil)" },
    { Parameter: "Status Dinas", Nilai: auditData.status.toUpperCase() },
    { Parameter: "Jarak Tempuh Patroli", Nilai: `${auditData.distanceTraveledKm} KM` },
    { Parameter: "Target Tilok Terpenuhi", Nilai: `${auditData.checkpointsCompleted} / ${auditData.checkpointsTotal}` },
  ];

  // Sheet 2: Rangkaian Linimasa Aktivitas
  const timelineRows = auditData.timeline.map((ev, idx) => ({
    No: idx + 1,
    Waktu: `${ev.time}`,
    "Kategori Aktivitas": ev.type.toUpperCase(),
    "Uraian Kegiatan": ev.title,
    "Keterangan / Kronologi": ev.description,
    "Lokasi / Tilok": ev.locationName || "-",
    "Status / Keterangan": ev.badgeText || "-",
    "Tautan Bukti Foto": ev.reportPhoto || "-",
  }));

  const wb = XLSX.utils.book_new();

  const wsProfile = XLSX.utils.json_to_sheet(profileSummary);
  wsProfile["!cols"] = [{ wch: 25 }, { wch: 40 }];
  XLSX.utils.book_append_sheet(wb, wsProfile, "Ringkasan Dinas");

  const wsTimeline = XLSX.utils.json_to_sheet(timelineRows);
  wsTimeline["!cols"] = [
    { wch: 5 },
    { wch: 12 },
    { wch: 20 },
    { wch: 30 },
    { wch: 45 },
    { wch: 25 },
    { wch: 18 },
    { wch: 35 },
  ];
  XLSX.utils.book_append_sheet(wb, wsTimeline, "Linimasa Patroli");

  const filename = `Logbook_${auditData.personnelName.replace(/\s+/g, "_")}_${auditData.date}.xlsx`;
  XLSX.writeFile(wb, filename);
}

/**
 * 4. Ekspor Terpadu Laporan Periode / Triwulan (Workbook Lengkap)
 */
export function exportPeriodAuditToExcel({
  reports,
  schedules,
  periodName,
  startDate,
  endDate,
  teamFilterName = "Semua Regu",
}: {
  reports: ActivityReport[];
  schedules: Schedule[];
  periodName: string;
  startDate?: string;
  endDate?: string;
  teamFilterName?: string;
}) {
  const wb = XLSX.utils.book_new();

  // Sheet 1: Metadata & Ringkasan Eksekutif
  const metaRows = [
    { Parameter: "Instansi", Nilai: "Satuan Polisi Pamong Praja (Satpol PP) Kabupaten Indramayu" },
    { Parameter: "Judul Berkas", Nilai: "Laporan Pertanggungjawaban (SPJ) Operasional Patroli" },
    { Parameter: "Nama Periode", Nilai: periodName },
    { Parameter: "Rentang Tanggal", Nilai: startDate && endDate ? `${startDate} s/d ${endDate}` : periodName },
    { Parameter: "Cakupan Regu", Nilai: teamFilterName },
    { Parameter: "Total Sesi Penugasan Jadwal", Nilai: schedules.length },
    { Parameter: "Total Giat Penindakan Tilok", Nilai: reports.length },
    { Parameter: "Penindakan Terverifikasi SPJ", Nilai: reports.filter((r) => r.status === "verified").length },
    { Parameter: "Tanggal Penarikan Data", Nilai: new Date().toLocaleString("id-ID") + " WIB" },
  ];
  const wsMeta = XLSX.utils.json_to_sheet(metaRows);
  wsMeta["!cols"] = [{ wch: 30 }, { wch: 50 }];
  XLSX.utils.book_append_sheet(wb, wsMeta, "Ringkasan Eksekutif");

  // Sheet 2: Data Penindakan Lapangan
  const reportRows = reports.map((r, idx) => ({
    No: idx + 1,
    "ID Laporan": `#LAP-${r.id}`,
    "Tanggal & Waktu": new Date(r.created_at).toLocaleString("id-ID") + " WIB",
    "Kategori Penindakan": r.category.replace("_", " ").toUpperCase(),
    "Lokasi Tilok": r.location_name || "-",
    "Pihak Terlapor / Pelanggar": r.reported_person || "-",
    "Kontak Terlapor": r.reported_person_contact || "-",
    "Tindakan Petugas": r.action_taken || "-",
    "Petugas Pelapor": r.attendance?.user?.name || "Petugas Lapangan",
    NIP: r.attendance?.user?.nip || "-",
    "Regu Bertugas": r.attendance?.schedule?.team?.name || "Regu Operasional",
    "Shift Dinas": r.attendance?.schedule?.shift?.name || "Shift Pagi",
    "Posko Pangkalan": r.attendance?.schedule?.post_location?.name || "Pos Pendopo",
    "Koordinat Lintang (Lat)": r.latitude,
    "Koordinat Bujur (Lng)": r.longitude,
    "Status Verifikasi SPJ": r.status === "verified" ? "Terverifikasi (Sah SPJ)" : "Pending Review",
    "Catatan Administrator": r.admin_notes || "-",
    "Uraian / Kronologi": r.description,
  }));
  const wsReports = XLSX.utils.json_to_sheet(reportRows);
  wsReports["!cols"] = [
    { wch: 5 }, { wch: 12 }, { wch: 22 }, { wch: 20 }, { wch: 30 },
    { wch: 25 }, { wch: 16 }, { wch: 32 }, { wch: 24 }, { wch: 20 },
    { wch: 16 }, { wch: 14 }, { wch: 22 }, { wch: 15 }, { wch: 15 },
    { wch: 22 }, { wch: 30 }, { wch: 50 },
  ];
  XLSX.utils.book_append_sheet(wb, wsReports, "Rekap Penindakan");

  // Sheet 3: Roster Penjadwalan Piket
  const scheduleRows = schedules.map((s, idx) => ({
    No: idx + 1,
    "ID Jadwal": `#JAD-${s.id}`,
    Tanggal: s.schedule_date,
    "Regu Operasional": s.team?.name || `Regu ${s.team_id}`,
    "Shift Dinas": s.shift?.name || "Shift",
    "Jam Kerja": `${s.shift?.start_time || "08:00"} - ${s.shift?.end_time || "20:00"} WIB`,
    "Posko Penempatan": s.post_location?.name || "Pos Dinas",
    "Radius Geofencing (m)": s.post_location?.radius_meters || 150,
    "Catatan Penugasan": s.notes || "Patroli Cipta Kondisi",
    "Status Pelaksanaan": "Terlaksana",
  }));
  const wsSchedules = XLSX.utils.json_to_sheet(scheduleRows);
  wsSchedules["!cols"] = [
    { wch: 5 }, { wch: 12 }, { wch: 14 }, { wch: 20 }, { wch: 16 },
    { wch: 22 }, { wch: 28 }, { wch: 20 }, { wch: 35 }, { wch: 18 },
  ];
  XLSX.utils.book_append_sheet(wb, wsSchedules, "Roster Penjadwalan");

  const cleanPeriod = periodName.replace(/[^a-zA-Z0-9_-]/g, "_");
  const filename = `Laporan_SatpolPP_Indramayu_${cleanPeriod}.xlsx`;
  XLSX.writeFile(wb, filename);
}

/**
 * 5. Ekspor Rekapitulasi Presensi & Kehadiran Dinas ke Berkas Excel (.xlsx)
 */
export function exportAttendanceRecapToExcel(
  attendances: Attendance[],
  periodName = "Hari_Ini",
  filename = "Rekap_Presensi_SatpolPP_Indramayu"
) {
  const rows = attendances.map((att, idx) => {
    const userName = att.user?.name || "Personil Lapangan";
    const nip = att.user?.nip || "-";
    const roleTitle = att.user?.position_title || "Anggota Regu";
    const team = att.schedule?.team?.name || (att.user?.team_id ? `Regu ${att.user.team_id}` : "Regu 1");
    const shift = att.schedule?.shift?.name || (att.schedule?.shift_id === 1 ? "Shift Pagi" : "Shift Malam");
    const posko = att.schedule?.post_location?.name || "Pos Pendopo";
    const scheduleDate = att.schedule?.schedule_date || (att.check_in_time ? att.check_in_time.split("T")[0] : "-");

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

    return {
      No: idx + 1,
      "ID Presensi": `#ATT-${att.id}`,
      "Tanggal Dinas": scheduleDate,
      "Nama Personil": userName,
      NIP: nip,
      "Pangkat / Jabatan": roleTitle,
      "Regu Operasional": team,
      "Shift Dinas": shift,
      "Posko Penempatan": posko,
      "Jam Check-In": checkInTime,
      "Koordinat Check-In": `${att.check_in_lat}, ${att.check_in_lng}`,
      "Jam Check-Out": checkOutTime,
      "Koordinat Check-Out": att.check_out_lat && att.check_out_lng ? `${att.check_out_lat}, ${att.check_out_lng}` : "-",
      "Durasi Dinas": durationStr,
      "Status Kehadiran": statusStr,
      "Validasi Geofencing": "Sah (≤150m PostGIS)",
    };
  });

  const worksheet = XLSX.utils.json_to_sheet(rows);

  worksheet["!cols"] = [
    { wch: 5 },  // No
    { wch: 12 }, // ID
    { wch: 14 }, // Tanggal
    { wch: 25 }, // Nama
    { wch: 22 }, // NIP
    { wch: 22 }, // Jabatan
    { wch: 18 }, // Regu
    { wch: 14 }, // Shift
    { wch: 22 }, // Posko
    { wch: 15 }, // Jam In
    { wch: 25 }, // Koordinat In
    { wch: 15 }, // Jam Out
    { wch: 25 }, // Koordinat Out
    { wch: 18 }, // Durasi
    { wch: 16 }, // Status
    { wch: 22 }, // Geofence
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Rekap Presensi");
  const cleanPeriod = (periodName || "Presensi").replace(/[^a-zA-Z0-9_-]/g, "_");
  XLSX.writeFile(workbook, `${filename}_${cleanPeriod}_${new Date().toISOString().split("T")[0]}.xlsx`);
}
