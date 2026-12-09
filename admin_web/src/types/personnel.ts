export interface Personnel {
  id: number;
  name: string;
  nip: string;
  email?: string;
  phone?: string;
  roleTitle: string; // Danru / Anggota
  teamName: string; // Regu 2 / Regu 1
  teamId: number;
  postName: string; // Pos Pendopo / Pos Mako
  avatarInitials: string;
  color: string; // Warna khas unik masing-masing personil untuk multi-tracking
  battery: number;
  speed: number;
  status: "patroli" | "standby" | "penindakan";
  inviteStatus?: "invited" | "active" | "inactive";
  lastCoords: [number, number];
  route: [number, number][];
  bearing?: number; // Derajat kompas 0-360
  headingText?: string; // misal: "Tenggara (145°)"
  accuracyMeters?: number; // Akurasi GPS dalam meter
  isMockGps?: boolean; // Deteksi Fake GPS
  nextTilok?: string; // Tilok tujuan berikutnya
  totalDistanceTodayKm?: number; // Jarak tempuh hari ini
  checkInTime?: string; // Jam presensi posko
  vehicleName?: string; // Nama armada patroli
}

export const initialPersonnelList: Personnel[] = [
  // 1. Personil 1 - Bripka Hendra (Emas / Amber)
  {
    id: 1,
    name: "Bripka Hendra Gunawan",
    nip: "199001012015011003",
    phone: "081234567890",
    roleTitle: "Danru (Komandan Regu 2)",
    teamName: "Regu 2",
    teamId: 2,
    postName: "Pos Pendopo",
    avatarInitials: "HG",
    color: "#F59E0B", // Emas / Amber
    battery: 84,
    speed: 24, // km/jam (mobil patroli bergerak)
    status: "patroli",
    bearing: 142,
    headingText: "Tenggara (142°)",
    accuracyMeters: 4.2,
    isMockGps: false,
    nextTilok: "Pasar Baru Indramayu (Jl. Sudirman)",
    totalDistanceTodayKm: 14.8,
    checkInTime: "08:03 WIB",
    vehicleName: "Mobil Patroli Ranger 02",
    lastCoords: [-6.3340, 108.3270],
    route: [
      [-6.3262, 108.3235], // 08:00 - Pendopo
      [-6.3280, 108.3225], // 09:15 - Taman Cimanuk
      [-6.3340, 108.3270], // 10:20 - Jl. Sudirman
      [-6.3417, 108.3298], // 11:30 - Pasar Baru
      [-6.3450, 108.3230], // 13:00 - Sport Centre
      [-6.3527, 108.3250], // 14:15 - Simpang Lima
      [-6.3262, 108.3235], // 15:30 - Pos Pendopo
    ],
  },

  // 2. Personil 2 - Briptu Agus (Biru Royal)
  {
    id: 2,
    name: "Briptu Agus Santoso",
    nip: "199304122017011005",
    phone: "081234567891",
    roleTitle: "Anggota (Operator Kamera / Geotag)",
    teamName: "Regu 2",
    teamId: 2,
    postName: "Pos Pendopo",
    avatarInitials: "AS",
    color: "#2563EB", // Biru Royal
    battery: 72,
    speed: 24,
    status: "patroli",
    bearing: 142,
    headingText: "Tenggara (142°)",
    accuracyMeters: 5.1,
    isMockGps: false,
    nextTilok: "Pasar Baru Indramayu",
    totalDistanceTodayKm: 14.8,
    checkInTime: "08:05 WIB",
    vehicleName: "Mobil Patroli Ranger 02",
    lastCoords: [-6.3341, 108.3273],
    route: [
      [-6.3263, 108.3238],
      [-6.3281, 108.3228],
      [-6.3341, 108.3273],
      [-6.3418, 108.3301],
      [-6.3451, 108.3233],
      [-6.3528, 108.3253],
      [-6.3263, 108.3238],
    ],
  },

  // 3. Personil 3 - Bripda Dani (Ungu / Violet)
  {
    id: 3,
    name: "Bripda Dani Ramdani",
    nip: "199608202020011007",
    phone: "081234567892",
    roleTitle: "Anggota (Patroli Motor Reaksi Cepat)",
    teamName: "Regu 2",
    teamId: 2,
    postName: "Pos Pendopo",
    avatarInitials: "DR",
    color: "#8B5CF6", // Ungu / Violet
    battery: 65,
    speed: 12,
    status: "penindakan",
    bearing: 88,
    headingText: "Timur (88°)",
    accuracyMeters: 3.8,
    isMockGps: false,
    nextTilok: "Penertiban PKL Trotoar Pasar Baru",
    totalDistanceTodayKm: 11.2,
    checkInTime: "08:12 WIB",
    vehicleName: "Motor Trail Reaksi Cepat 05",
    lastCoords: [-6.3412, 108.3292],
    route: [
      [-6.3262, 108.3235],
      [-6.3300, 108.3250],
      [-6.3412, 108.3292],
      [-6.3460, 108.3315],
      [-6.3490, 108.3280],
      [-6.3412, 108.3292],
    ],
  },

  // 4. Personil 4 - Briptu Iwan (Cyan / Teal)
  {
    id: 4,
    name: "Briptu Iwan Setiawan",
    nip: "199402152018011006",
    phone: "081234567893",
    roleTitle: "Anggota Siaga Pos Pendopo",
    teamName: "Regu 2",
    teamId: 2,
    postName: "Pos Pendopo",
    avatarInitials: "IS",
    color: "#06B6D4", // Cyan / Teal
    battery: 91,
    speed: 0,
    status: "standby",
    bearing: 0,
    headingText: "Utara (0° - Stasioner)",
    accuracyMeters: 2.9,
    isMockGps: false,
    nextTilok: "Posko Alun-Alun Pendopo (Siaga Aduan)",
    totalDistanceTodayKm: 2.1,
    checkInTime: "07:55 WIB",
    vehicleName: "Siaga Posko Alun-alun",
    lastCoords: [-6.3262, 108.3235],
    route: [
      [-6.3262, 108.3235],
      [-6.3270, 108.3242],
      [-6.3265, 108.3230],
      [-6.3262, 108.3235],
    ],
  },

  // 5. Personil 5 - Bripka Dedi (Hijau Emerald)
  {
    id: 5,
    name: "Bripka Dedi Supriyadi",
    nip: "199102022016021004",
    phone: "081234567894",
    roleTitle: "Danru Mako (Regu 1)",
    teamName: "Regu 1",
    teamId: 1,
    postName: "Pos Pendopo",
    avatarInitials: "DS",
    color: "#10B981", // Hijau Emerald
    battery: 88,
    speed: 8,
    status: "patroli",
    bearing: 210,
    headingText: "Barat Daya (210°)",
    accuracyMeters: 3.1,
    isMockGps: false,
    nextTilok: "Patroli Wilayah Jl. RA Kartini & Kodim",
    totalDistanceTodayKm: 5.6,
    checkInTime: "07:48 WIB",
    vehicleName: "Mobil Patroli Tanggap Darurat",
    lastCoords: [-6.3315, 108.3255],
    route: [
      [-6.3315, 108.3255],
      [-6.3360, 108.3240],
      [-6.3390, 108.3210],
      [-6.3350, 108.3230],
      [-6.3315, 108.3255],
    ],
  },

  // 6. Personil 6 - Bripda Rian (Merah Mawar / Crimson)
  {
    id: 6,
    name: "Bripda Rian Pratama",
    nip: "199805102022011009",
    phone: "081234567895",
    roleTitle: "Anggota Siaga Mako",
    teamName: "Regu 1",
    teamId: 1,
    postName: "Pos Pendopo",
    avatarInitials: "RP",
    color: "#E11D48", // Merah Mawar / Crimson
    battery: 79,
    speed: 0,
    status: "standby",
    bearing: 0,
    headingText: "Stasioner Pos Mako",
    accuracyMeters: 4.0,
    isMockGps: false,
    nextTilok: "Layanan Pengaduan Call Center Mako",
    totalDistanceTodayKm: 1.4,
    checkInTime: "07:52 WIB",
    vehicleName: "Markas Komando",
    lastCoords: [-6.3318, 108.3258],
    route: [
      [-6.3318, 108.3258],
      [-6.3325, 108.3265],
      [-6.3318, 108.3258],
    ],
  },
];
