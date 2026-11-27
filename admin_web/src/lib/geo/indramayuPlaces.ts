export interface IndramayuPlace {
  name: string;
  category: "Masjid / Religi" | "Taman & Ruang Publik" | "Pasar & Perbelanjaan" | "Wisata & Pantai" | "Pemerintahan & Medis" | "Kecamatan / Wilayah";
  address: string;
  latitude: number;
  longitude: number;
  keywords: string[];
}

export const indramayuPlacesDatabase: IndramayuPlace[] = [
  // 1. Tempat Ibadah & Ikon Religi
  {
    name: "Islamic Center Indramayu (Masjid Syekh Abdul Manan)",
    category: "Masjid / Religi",
    address: "Jl. Soekarno Hatta No. 1, Simpang Lima Pekandangan, Indramayu",
    latitude: -6.352331,
    longitude: 108.322940,
    keywords: ["islamic center", "syekh abdul manan", "masjid islamic center", "simpang lima islamic", "pekandangan"],
  },
  {
    name: "Masjid Agung Indramayu",
    category: "Masjid / Religi",
    address: "Jl. Mayjen Sutoyo, Alun-Alun Pusat Kota Indramayu",
    latitude: -6.325900,
    longitude: 108.322900,
    keywords: ["masjid agung", "alun-alun indramayu", "pusat kota", "masjid besar"],
  },
  {
    name: "Vihara Dharma Rahayu Indramayu",
    category: "Masjid / Religi",
    address: "Jl. Veteran No. 2, Lemahabang, Indramayu",
    latitude: -6.328900,
    longitude: 108.321700,
    keywords: ["vihara", "klenteng", "dharma rahayu", "veteran"],
  },
  {
    name: "Gereja Kristen Pasundan Indramayu",
    category: "Masjid / Religi",
    address: "Jl. Cimanuk No. 12, Margadadi, Indramayu",
    latitude: -6.327600,
    longitude: 108.323800,
    keywords: ["gereja", "gkp", "pasundan", "cimanuk"],
  },

  // 2. Ruang Publik, Taman & Ikon Kota
  {
    name: "Taman Cimanuk Indramayu",
    category: "Taman & Ruang Publik",
    address: "Bantaran Kali Cimanuk, Jl. Veteran, Margadadi",
    latitude: -6.328000,
    longitude: 108.322500,
    keywords: ["taman cimanuk", "kali cimanuk", "sungai cimanuk", "tilok 1", "kuliner cimanuk"],
  },
  {
    name: "Sport Centre Singalodra Indramayu",
    category: "Taman & Ruang Publik",
    address: "Jl. Singalodra, Karanganyar, Indramayu",
    latitude: -6.345000,
    longitude: 108.323000,
    keywords: ["sport centre", "stadion", "gor", "singalodra", "tilok 3", "olahraga"],
  },
  {
    name: "Alun-Alun Indramayu (Pendopo)",
    category: "Taman & Ruang Publik",
    address: "Jl. Mayjen Sutoyo No. 1, Margadadi",
    latitude: -6.326200,
    longitude: 108.323500,
    keywords: ["alun alun", "alun-alun", "pendopo", "pos pendopo", "bupati"],
  },
  {
    name: "Alun-Alun Jatibarang",
    category: "Taman & Ruang Publik",
    address: "Pusat Kota Jatibarang, Indramayu",
    latitude: -6.471000,
    longitude: 108.315000,
    keywords: ["alun alun jatibarang", "jatibarang", "keramaian"],
  },
  {
    name: "Alun-Alun Haurgeulis",
    category: "Taman & Ruang Publik",
    address: "Jl. Jend. Sudirman, Haurgeulis, Indramayu",
    latitude: -6.458000,
    longitude: 107.971000,
    keywords: ["alun alun haurgeulis", "haurgeulis"],
  },
  {
    name: "Taman Kehati Indramayu",
    category: "Taman & Ruang Publik",
    address: "Jl. Pahlawan, Margadadi, Indramayu",
    latitude: -6.348200,
    longitude: 108.321800,
    keywords: ["taman kehati", "keanekaragaman hayati", "kijang"],
  },
  {
    name: "Bundaran Simpang Lima (Tugu Mangga)",
    category: "Taman & Ruang Publik",
    address: "Jl. Soekarno Hatta, Simpang Lima Pekandangan",
    latitude: -6.352700,
    longitude: 108.325000,
    keywords: ["simpang lima", "tugu mangga", "bundaran mangga", "tilok 4"],
  },
  {
    name: "Bundaran Kijang Indramayu",
    category: "Taman & Ruang Publik",
    address: "Jl. DI Panjaitan - Jl. Jend. Sudirman, Indramayu",
    latitude: -6.338200,
    longitude: 108.328500,
    keywords: ["bundaran kijang", "tugu kijang"],
  },

  // 3. Pasar & Pusat Perbelanjaan
  {
    name: "Pasar Baru Indramayu",
    category: "Pasar & Perbelanjaan",
    address: "Jl. Jend. Sudirman, Karangmalang, Indramayu",
    latitude: -6.341700,
    longitude: 108.329800,
    keywords: ["pasar baru", "pasar indramayu", "sudirman", "tilok 2"],
  },
  {
    name: "Pasar Mambo Indramayu (Sentra Kuliner)",
    category: "Pasar & Perbelanjaan",
    address: "Jl. Ahmad Yani, Margadadi, Indramayu",
    latitude: -6.329800,
    longitude: 108.324200,
    keywords: ["pasar mambo", "mambo", "kuliner malam", "ahmad yani"],
  },
  {
    name: "Pasar Jatibarang",
    category: "Pasar & Perbelanjaan",
    address: "Jl. Mayor Dasuki, Jatibarang, Indramayu",
    latitude: -6.474000,
    longitude: 108.312000,
    keywords: ["pasar jatibarang", "jatibarang"],
  },
  {
    name: "Pasar Karangampel",
    category: "Pasar & Perbelanjaan",
    address: "Jl. Raya Karangampel, Indramayu",
    latitude: -6.463000,
    longitude: 108.452000,
    keywords: ["pasar karangampel", "karangampel"],
  },
  {
    name: "Pasar Daerah Patrol",
    category: "Pasar & Perbelanjaan",
    address: "Jl. Raya Pantura Patrol, Indramayu",
    latitude: -6.305000,
    longitude: 108.012000,
    keywords: ["pasar patrol", "patrol pantura"],
  },
  {
    name: "Toserba Surya Indramayu",
    category: "Pasar & Perbelanjaan",
    address: "Jl. Jend. Sudirman No. 18, Lemahabang, Indramayu",
    latitude: -6.334000,
    longitude: 108.324000,
    keywords: ["surya", "toserba surya", "mall", "swalayan surya"],
  },
  {
    name: "Toserba Yogya Indramayu",
    category: "Pasar & Perbelanjaan",
    address: "Jl. DI Panjaitan No. 45, Karanganyar, Indramayu",
    latitude: -6.338900,
    longitude: 108.327500,
    keywords: ["yogya", "toserba yogya", "swalayan yogya"],
  },

  // 4. Pariwisata & Pantai
  {
    name: "Pantai Karangsong & Hutan Mangrove",
    category: "Wisata & Pantai",
    address: "Desa Karangsong, Kec. Indramayu",
    latitude: -6.315000,
    longitude: 108.358000,
    keywords: ["pantai karangsong", "karangsong", "mangrove", "hutan mangrove"],
  },
  {
    name: "Pantai Balongan Indah (Pantai Bali)",
    category: "Wisata & Pantai",
    address: "Desa Balongan, Kec. Balongan, Indramayu",
    latitude: -6.368500,
    longitude: 108.384200,
    keywords: ["pantai bali", "pantai balongan indah", "balongan"],
  },
  {
    name: "Pantai Glayem Juntinyuat",
    category: "Wisata & Pantai",
    address: "Desa Juntinyuat, Kec. Juntinyuat, Indramayu",
    latitude: -6.418000,
    longitude: 108.435000,
    keywords: ["pantai glayem", "glayem", "kuliner ikan bakar"],
  },
  {
    name: "Pantai Tirtamaya Indramayu",
    category: "Wisata & Pantai",
    address: "Jl. Raya Cirebon-Indramayu, Juntinyuat",
    latitude: -6.402000,
    longitude: 108.423000,
    keywords: ["pantai tirtamaya", "tirtamaya"],
  },
  {
    name: "Agrowisata Situ Bolang Cantigi",
    category: "Wisata & Pantai",
    address: "Desa Jatisawit Lor, Kec. Cantigi, Indramayu",
    latitude: -6.372000,
    longitude: 108.245000,
    keywords: ["situ bolang", "kebun mangga", "cantigi"],
  },

  // 5. Instansi Pemerintahan, Keamanan & Medis
  {
    name: "Kantor Satpol PP Kabupaten Indramayu (Mako)",
    category: "Pemerintahan & Medis",
    address: "Jl. RA Kartini No. 15, Margadadi, Indramayu",
    latitude: -6.331500,
    longitude: 108.325500,
    keywords: ["mako satpol pp", "satpol pp", "pos mako", "kantor satpol"],
  },
  {
    name: "Pendopo / Kantor Bupati Indramayu",
    category: "Pemerintahan & Medis",
    address: "Jl. Mayjen Sutoyo No. 1, Indramayu",
    latitude: -6.326200,
    longitude: 108.323500,
    keywords: ["pendopo", "bupati", "kantor bupati"],
  },
  {
    name: "Polres Indramayu",
    category: "Pemerintahan & Medis",
    address: "Jl. Gatot Subroto No. 1, Indramayu",
    latitude: -6.341500,
    longitude: 108.321200,
    keywords: ["polres", "polisi", "gatot subroto"],
  },
  {
    name: "RSUD Indramayu",
    category: "Pemerintahan & Medis",
    address: "Jl. Murah Nara No. 7, Sindang, Indramayu",
    latitude: -6.336500,
    longitude: 108.318000,
    keywords: ["rsud indramayu", "rumah sakit", "murahnara", "sindang"],
  },
  {
    name: "RSUD MA Sentot Patrol",
    category: "Pemerintahan & Medis",
    address: "Jl. Raya Patrol No. 1, Patrol, Indramayu",
    latitude: -6.308000,
    longitude: 108.015000,
    keywords: ["rsud patrol", "ma sentot", "rumah sakit patrol"],
  },
  {
    name: "Stasiun Kereta Api Jatibarang",
    category: "Pemerintahan & Medis",
    address: "Jl. Mayor Dasuki, Jatibarang, Indramayu",
    latitude: -6.474500,
    longitude: 108.309000,
    keywords: ["stasiun jatibarang", "kereta jatibarang"],
  },
  {
    name: "Stasiun Kereta Api Haurgeulis",
    category: "Pemerintahan & Medis",
    address: "Haurgeulis, Kabupaten Indramayu",
    latitude: -6.459000,
    longitude: 107.968000,
    keywords: ["stasiun haurgeulis", "kereta haurgeulis"],
  },
];

/**
 * Fungsi pencarian cerdas lokal Kabupaten Indramayu
 * Mendukung pencarian fuzzy berdasarkan nama, alamat, dan kata kunci
 */
export function searchIndramayuPlaces(query: string): IndramayuPlace[] {
  const clean = query.trim().toLowerCase();
  if (!clean) return [];

  const terms = clean.split(/\s+/).filter(Boolean);

  return indramayuPlacesDatabase.filter((place) => {
    const haystack = [
      place.name.toLowerCase(),
      place.address.toLowerCase(),
      ...place.keywords.map((k) => k.toLowerCase()),
    ].join(" ");

    // Harus cocok dengan setidaknya satu atau semua term
    return terms.every((term) => haystack.includes(term));
  });
}

