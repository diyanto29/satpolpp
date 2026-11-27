import 'package:flutter/foundation.dart';
import 'package:url_launcher/url_launcher.dart';

// ============================================================================
// [SKRIPSI - BAB 3 & 4] GOOGLE MAPS NAVIGATION LAUNCHER
// ============================================================================
// Membuka navigasi rute turn-by-turn langsung ke Google Maps
// menuju titik sasaran Tilok patroli atau Posko dinas.
class MapLauncher {
  static Future<bool> openDirections({
    required double latitude,
    required double longitude,
    String? label,
  }) async {
    final query = label != null ? Uri.encodeComponent(label) : '';
    // Format URI standar universal Google Maps
    final googleMapsUrl = Uri.parse(
      'https://www.google.com/maps/dir/?api=1&destination=$latitude,$longitude&destination_place_id=$query',
    );

    try {
      if (await canLaunchUrl(googleMapsUrl)) {
        await launchUrl(googleMapsUrl, mode: LaunchMode.externalApplication);
        return true;
      } else {
        // Fallback browser URL
        await launchUrl(googleMapsUrl, mode: LaunchMode.platformDefault);
        return true;
      }
    } catch (e) {
      debugPrint('[MapLauncher Error] Tidak dapat membuka navigasi: $e');
      return false;
    }
  }
}

