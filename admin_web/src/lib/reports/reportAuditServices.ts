/**
 * ============================================================================
 * [SKRIPSI - BAB 3 & 4] SERVICE AUDIT LINIMASA & REKAPITULASI LAPORAN
 * ============================================================================
 * Menyediakan agregasi data temporal & spasial untuk:
 * 1. Linimasa Harian Personil (Personnel Daily Audit Trail)
 * 2. Kinerja & Jejak Patroli Regu (Team Operational Activity)
 * 3. Rekapitulasi Shift Penugasan & SPJ Dinas (Shift & Postko Summary)
 * 
 * Sesuai Standar Normalisasi PostgreSQL Supabase & PostGIS
 */

import { Personnel, initialPersonnelList } from "@/types/personnel";
import { ActivityReport, Team, Shift, PostLocation } from "@/types/database";

export interface TimelineEvent {
  id: string;
  time: string; // e.g. "08:03 WIB"
  type: "checkin" | "checkpoint" | "incident" | "standby" | "checkout";
  title: string;
  description: string;
  locationName: string;
  coordinates: [number, number];
  badgeText?: string;
  badgeColor?: string;
  reportId?: number;
  reportPhoto?: string;
  reportedPerson?: string;
  actionTaken?: string;
}

export interface PersonnelDailyAudit {
  personnelId: number;
  personnelName: string;
  nip: string;
  roleTitle: string;
  avatarInitials: string;
  date: string; // "YYYY-MM-DD"
  hasDuty: boolean;
  shiftName: string;
  teamName: string;
  teamId: number;
  postName: string;
  checkInTime: string | null;
  checkOutTime: string | null;
  status: "active" | "completed" | "off" | "absent";
  totalDuration: string;
  distanceTraveledKm: number;
  checkpointsCompleted: number;
  checkpointsTotal: number;
  mockDetected: boolean;
  timeline: TimelineEvent[];
  routeCoordinates: [number, number][];
}

export interface TeamDailyActivity {
  teamId: number;
  teamName: string;
  date: string;
  shiftName: string;
  postName: string;
  commanderName: string;
  attendanceRate: number; // e.g. 100%
  totalMembers: number;
  presentMembers: {
    id: number;
    name: string;
    nip: string;
    roleTitle: string;
    checkInTime: string;
    battery: number;
    avatarInitials: string;
  }[];
  checkpointsSummary: {
    name: string;
    visitedTime: string;
    status: "completed" | "pending";
    coordinates: [number, number];
  }[];
  incidentReports: {
    id: number;
    category: string;
    locationName: string;
    time: string;
    reportedPerson: string;
    actionTaken: string;
    reporterName: string;
    photoPath: string;
  }[];
}

export interface ShiftAuditSummary {
  date: string;
  shiftId: number;
  shiftName: string;
  shiftHours: string;
  postPendopo: {
    teamName: string;
    commanderName: string;
    membersPresent: number;
    membersTotal: number;
    status: "active" | "completed";
  };
  postMako: {
    teamName: string;
    commanderName: string;
    membersPresent: number;
    membersTotal: number;
    status: "active" | "completed";
  };
  violationStats: {
    penertibanPkl: number;
    trantibum: number;
    reklameLiar: number;
    mirasAsusila: number;
  };
  totalIncidents: number;
}

/**
 * Mengambil data linimasa harian untuk 1 personil pada tanggal tertentu
 */
export function getPersonnelDailyAudit(personnelId: number, dateStr: string): PersonnelDailyAudit {
  const person = initialPersonnelList.find((p) => p.id === personnelId) || initialPersonnelList[0];
  
  // Hitung hari ini
  const todayStr = new Date().toISOString().split("T")[0];
  const isToday = dateStr === todayStr;

  // Tanggal yang ada dinas (mock: hari ini dan 3 hari lalu ada dinas)
  const dayOffset = (new Date(todayStr).getTime() - new Date(dateStr).getTime()) / (1000 * 3600 * 24);
  const hasDuty = Math.abs(dayOffset) % 2 === 0 || isToday; // Jadwal selang-seling dinas

  if (!hasDuty) {
    return {
      personnelId: person.id,
      personnelName: person.name,
      nip: person.nip,
      roleTitle: person.roleTitle,
      avatarInitials: person.avatarInitials,
      date: dateStr,
      hasDuty: false,
      shiftName: "Lepas Piket / Libur",
      teamName: person.teamName,
      teamId: person.teamId,
      postName: "-",
      checkInTime: null,
      checkOutTime: null,
      status: "off",
      totalDuration: "0 Jam (Lepas Dinas)",
      distanceTraveledKm: 0,
      checkpointsCompleted: 0,
      checkpointsTotal: 4,
      mockDetected: false,
      timeline: [],
      routeCoordinates: [],
    };
  }

  // Linimasa realistis Satpol PP Indramayu
  const timeline: TimelineEvent[] = [
    {
      id: "ev-1",
      time: "08:03 WIB",
      type: "checkin",
      title: "Presensi Masuk Piket (Geofencing Valid)",
      description: "Berhasil check-in via sensor GPS di Pos Pendopo Indramayu. Jarak ke titik tengah posko 34 meter (toleransi 150m). Perangkat: Samsung Galaxy A54 (Anti-Mock GPS lolos).",
      locationName: "Posko Pendopo Kabupaten Indramayu",
      coordinates: [-6.3262, 108.3235],
      badgeText: "Geofence 34m",
      badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    {
      id: "ev-2",
      time: "09:20 WIB",
      type: "checkpoint",
      title: "Target Tilok 1: Alun-Alun & Sentra Kota",
      description: "Patroli jalan kaki dan cipta kondisi ketertiban umum di sekeliling Alun-alun Indramayu. Situasi tertib dan kondusif.",
      locationName: "Alun-Alun Indramayu",
      coordinates: [-6.3280, 108.3225],
      badgeText: "Tilok Selesai",
      badgeColor: "bg-blue-50 text-blue-700 border-blue-200",
    },
    {
      id: "ev-3",
      time: "10:42 WIB",
      type: "incident",
      title: "Tindakan Penertiban PKL di Trotoar Jalan",
      description: "Ditemukan gerobak pedagang es buah berjualan di atas trotoar pejalan kaki yang mengganggu arus pejalan. Petugas memberikan teguran lisan secara humanis dan membantu relokasi ke area sentra kuliner berizin.",
      locationName: "Pasar Baru Indramayu (Jl. Sudirman)",
      coordinates: [-6.3417, 108.3298],
      badgeText: "Laporan In-App",
      badgeColor: "bg-rose-50 text-rose-700 border-rose-200",
      reportId: 1,
      reportPhoto: "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=800&q=80",
      reportedPerson: "Bpk. Anwar (Pedagang Es Buah)",
      actionTaken: "Himbauan Humanis & Relokasi",
    },
    {
      id: "ev-4",
      time: "12:15 WIB",
      type: "standby",
      title: "Siaga Posko & ISHOMA",
      description: "Kembali ke Pos Pendopo untuk istirahat siang, sholat, dan stanby respon cepat panggilan darurat warga.",
      locationName: "Pos Pendopo Indramayu",
      coordinates: [-6.3262, 108.3235],
      badgeText: "Siaga Mako",
      badgeColor: "bg-amber-50 text-amber-700 border-amber-200",
    },
    {
      id: "ev-5",
      time: "14:35 WIB",
      type: "checkpoint",
      title: "Target Tilok 2: Taman Cimanuk Indramayu",
      description: "Patroli mobilitas menyusuri bantaran Sungai Cimanuk. Memberikan himbauan kebersihan taman kepada para pengunjung dan komunitas remaja.",
      locationName: "Taman Sungai Cimanuk",
      coordinates: [-6.3280, 108.3225],
      badgeText: "Tilok Selesai",
      badgeColor: "bg-blue-50 text-blue-700 border-blue-200",
    },
    {
      id: "ev-6",
      time: "16:50 WIB",
      type: "checkpoint",
      title: "Target Tilok 3: Simpang Lima Indramayu",
      description: "Pemantauan ketertiban reklame liar, spanduk tanpa izin pada pohon jalan, dan pengaturan kelancaran arus kendaraan sore hari.",
      locationName: "Bunderan Simpang Lima Indramayu",
      coordinates: [-6.3527, 108.3250],
      badgeText: "Tilok Selesai",
      badgeColor: "bg-blue-50 text-blue-700 border-blue-200",
    },
  ];

  if (!isToday) {
    timeline.push({
      id: "ev-7",
      time: "20:05 WIB",
      type: "checkout",
      title: "Presensi Pulang & Serah Terima Shift",
      description: "Apel selesai dinas di Pos Pendopo bersama Komandan Regu (Danru) dan serah terima buku mutasi ke Regu Shift Malam.",
      locationName: "Pos Pendopo Indramayu",
      coordinates: [-6.3262, 108.3235],
      badgeText: "Tuntas 12 Jam",
      badgeColor: "bg-slate-900 text-[#FACC15] border-slate-800",
    });
  }

  return {
    personnelId: person.id,
    personnelName: person.name,
    nip: person.nip,
    roleTitle: person.roleTitle,
    avatarInitials: person.avatarInitials,
    date: dateStr,
    hasDuty: true,
    shiftName: "Shift Pagi (08:00 - 20:00 WIB)",
    teamName: person.teamName,
    teamId: person.teamId,
    postName: person.postName,
    checkInTime: "08:03 WIB",
    checkOutTime: isToday ? null : "20:05 WIB",
    status: isToday ? "active" : "completed",
    totalDuration: isToday ? "Sedang Berjalan (Shift Pagi)" : "12 Jam 2 Menit",
    distanceTraveledKm: 14.8,
    checkpointsCompleted: isToday ? 3 : 4,
    checkpointsTotal: 4,
    mockDetected: false,
    timeline,
    routeCoordinates: person.route,
  };
}

/**
 * Mengambil aktivitas regu operasional pada tanggal tertentu
 */
export function getTeamDailyActivity(teamId: number, dateStr: string): TeamDailyActivity {
  const teamMembers = initialPersonnelList.filter((p) => p.teamId === teamId);
  const commander = teamMembers.find((p) => p.roleTitle.includes("Danru")) || teamMembers[0] || initialPersonnelList[0];

  return {
    teamId,
    teamName: commander?.teamName || `Regu ${teamId}`,
    date: dateStr,
    shiftName: "Shift Pagi (08:00 - 20:00 WIB)",
    postName: commander?.postName || "Pos Pendopo",
    commanderName: commander?.name || "Bripka Hendra Gunawan",
    attendanceRate: 100,
    totalMembers: teamMembers.length || 4,
    presentMembers: (teamMembers.length ? teamMembers : initialPersonnelList.slice(0, 4)).map((m) => ({
      id: m.id,
      name: m.name,
      nip: m.nip,
      roleTitle: m.roleTitle,
      checkInTime: "08:02 WIB",
      battery: m.battery,
      avatarInitials: m.avatarInitials,
    })),
    checkpointsSummary: [
      { name: "Alun-Alun Indramayu", visitedTime: "09:20 WIB", status: "completed", coordinates: [-6.3280, 108.3225] },
      { name: "Pasar Baru (Jl. Sudirman)", visitedTime: "10:42 WIB", status: "completed", coordinates: [-6.3417, 108.3298] },
      { name: "Taman Cimanuk", visitedTime: "14:35 WIB", status: "completed", coordinates: [-6.3280, 108.3225] },
      { name: "Simpang Lima", visitedTime: "16:50 WIB", status: "completed", coordinates: [-6.3527, 108.3250] },
    ],
    incidentReports: [
      {
        id: 1,
        category: "Penertiban PKL",
        locationName: "Pasar Baru Indramayu (Jl. Sudirman)",
        time: "10:42 WIB",
        reportedPerson: "Bpk. Anwar (Pedagang Es Buah)",
        actionTaken: "Himbauan Humanis & Relokasi ke Sentra Kuliner",
        reporterName: "Bripda Dani Ramdani",
        photoPath: "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=800&q=80",
      },
      {
        id: 2,
        category: "Trantibum & Taman",
        locationName: "Taman Cimanuk Indramayu",
        time: "14:40 WIB",
        reportedPerson: "Pengunjung / Komunitas",
        actionTaken: "Pemberian Arahan Kebersihan & Ketertiban",
        reporterName: "Briptu Agus Santoso",
        photoPath: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80",
      },
    ],
  };
}

/**
 * Mengambil rekapitulasi shift dinas & audit dua posko pada tanggal tertentu
 */
export function getShiftAuditSummary(dateStr: string, shiftId: number = 1): ShiftAuditSummary {
  return {
    date: dateStr,
    shiftId,
    shiftName: shiftId === 1 ? "Shift Pagi" : "Shift Malam",
    shiftHours: shiftId === 1 ? "08:00 - 20:00 WIB" : "20:00 - 08:00 WIB",
    postPendopo: {
      teamName: "Regu 2 Operasional",
      commanderName: "Bripka Hendra Gunawan",
      membersPresent: 4,
      membersTotal: 4,
      status: "active",
    },
    postMako: {
      teamName: "Regu 1 Operasional",
      commanderName: "Bripka Dedi Supriyadi",
      membersPresent: 4,
      membersTotal: 4,
      status: "active",
    },
    violationStats: {
      penertibanPkl: 3,
      trantibum: 2,
      reklameLiar: 1,
      mirasAsusila: 0,
    },
    totalIncidents: 6,
  };
}

