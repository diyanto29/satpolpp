import { searchIndramayuPlaces, IndramayuPlace } from "./indramayuPlaces";

export interface GeoSearchResult {
  name: string;
  address: string;
  lat: number;
  lng: number;
  source: "Database Indramayu" | "ArcGIS Global" | "Google Maps Link / Koordinat" | "OpenStreetMap";
}

/**
 * 1. Deteksi input berupa koordinat langsung (contoh: "-6.352331, 108.322940")
 */
export function parseCoordinates(query: string): { lat: number; lng: number } | null {
  const trimmed = query.trim();
  const match = trimmed.match(/^(-?\d{1,2}\.\d+)[,\s]+(-?\d{1,3}\.\d+)$/);
  if (match) {
    const lat = parseFloat(match[1]);
    const lng = parseFloat(match[2]);
    if (!isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
      return { lat, lng };
    }
  }
  return null;
}

/**
 * 2. Deteksi input berupa URL / Tautan Google Maps
 * Contoh: "https://www.google.com/maps/place/.../@-6.352331,108.32294,17z/..."
 */
export function parseGoogleMapsUrl(url: string): { lat: number; lng: number; name?: string } | null {
  const trimmed = url.trim();
  if (!trimmed.includes("google.com/maps") && !trimmed.includes("maps.app.goo.gl")) {
    return null;
  }

  // Cari pola @lat,lng
  const match = trimmed.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (match) {
    const lat = parseFloat(match[1]);
    const lng = parseFloat(match[2]);
    
    // Coba ambil nama tempat dari URL jika ada
    let name: string | undefined;
    const nameMatch = trimmed.match(/\/place\/([^/@]+)/);
    if (nameMatch) {
      name = decodeURIComponent(nameMatch[1].replace(/\+/g, " "));
    }

    return { lat, lng, name };
  }

  return null;
}

/**
 * 3. Mesin Pencarian Hybrid Akurat:
 * - Prioritas 1: Parse Link Google Maps / Koordinat
 * - Prioritas 2: Database Lokal Indramayu (Masjid, Wisata, Pasar, Kantor, Faskes)
 * - Prioritas 3: Esri ArcGIS World Geocoding Service (Global POI, No API Key Needed)
 * - Prioritas 4: OpenStreetMap Nominatim
 */
export async function searchPlacesHybrid(query: string): Promise<GeoSearchResult[]> {
  const cleanQuery = query.trim();
  if (!cleanQuery) return [];

  const results: GeoSearchResult[] = [];

  // A. Periksa apakah user memasukkan URL Google Maps
  const gmapsMatch = parseGoogleMapsUrl(cleanQuery);
  if (gmapsMatch) {
    return [
      {
        name: gmapsMatch.name ? `Tilok: ${gmapsMatch.name}` : "Titik Tautan Google Maps",
        address: `Koordinat diekstrak dari Google Maps: ${gmapsMatch.lat.toFixed(6)}, ${gmapsMatch.lng.toFixed(6)}`,
        lat: gmapsMatch.lat,
        lng: gmapsMatch.lng,
        source: "Google Maps Link / Koordinat",
      },
    ];
  }

  // B. Periksa apakah user memasukkan koordinat mentah
  const coordMatch = parseCoordinates(cleanQuery);
  if (coordMatch) {
    return [
      {
        name: `Koordinat (${coordMatch.lat.toFixed(6)}, ${coordMatch.lng.toFixed(6)})`,
        address: "Titik koordinat kustom input langsung",
        lat: coordMatch.lat,
        lng: coordMatch.lng,
        source: "Google Maps Link / Koordinat",
      },
    ];
  }

  // C. Cari di Database Lokal Indramayu (0ms response, 100% akurat untuk tempat penting)
  const localMatches = searchIndramayuPlaces(cleanQuery);
  for (const loc of localMatches) {
    results.push({
      name: loc.name,
      address: loc.address,
      lat: loc.latitude,
      lng: loc.longitude,
      source: "Database Indramayu",
    });
  }

  // D. Query Esri ArcGIS World Geocoding Engine (Kaya data POI komersial & fasilitas publik, Tanpa API Key)
  try {
    const arcGisQuery = cleanQuery.toLowerCase().includes("indramayu")
      ? cleanQuery
      : `${cleanQuery} Indramayu`;

    const arcGisUrl = `https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?f=json&singleLine=${encodeURIComponent(
      arcGisQuery
    )}&maxLocations=5`;

    const arcGisRes = await fetch(arcGisUrl);
    const arcGisData = await arcGisRes.json();

    if (arcGisData && Array.isArray(arcGisData.candidates)) {
      for (const item of arcGisData.candidates) {
        if (item.location && item.score >= 70) {
          const lat = Number(item.location.y);
          const lng = Number(item.location.x);

          // Hindari duplikasi jika sudah ada di hasil lokal dalam radius 150m
          const isDuplicate = results.some(
            (r) => Math.abs(r.lat - lat) < 0.0015 && Math.abs(r.lng - lng) < 0.0015
          );

          if (!isDuplicate) {
            results.push({
              name: item.address.split(",")[0],
              address: item.address,
              lat: lat,
              lng: lng,
              source: "ArcGIS Global",
            });
          }
        }
      }
    }
  } catch (err) {
    console.warn("ArcGIS lookup warning:", err);
  }

  // E. Jika masih sedikit (< 3), tambahkan OpenStreetMap Nominatim sebagai pelengkap
  if (results.length < 3) {
    try {
      const osmQuery = encodeURIComponent(`${cleanQuery} Indramayu`);
      const osmRes = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${osmQuery}&countrycodes=id&limit=3`,
        { headers: { "Accept-Language": "id" } }
      );
      const osmData = await osmRes.json();

      if (Array.isArray(osmData)) {
        for (const item of osmData) {
          const lat = parseFloat(item.lat);
          const lng = parseFloat(item.lon);

          const isDuplicate = results.some(
            (r) => Math.abs(r.lat - lat) < 0.002 && Math.abs(r.lng - lng) < 0.002
          );

          if (!isDuplicate) {
            results.push({
              name: item.display_name.split(",")[0],
              address: item.display_name,
              lat: lat,
              lng: lng,
              source: "OpenStreetMap",
            });
          }
        }
      }
    } catch (_) {}
  }

  return results;
}

