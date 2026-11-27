import 'dart:async';
import 'package:flutter/foundation.dart';
import 'package:geolocator/geolocator.dart';
import 'package:permission_handler/permission_handler.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

// ============================================================================
// [SKRIPSI - BAB 3 & 4] ANDROID FOREGROUND LOCATION SERVICE & ANTI-MOCK GPS
// ============================================================================
// Sesuai Spesifikasi PRD Satpol PP:
// 1. Privasi Ketat: GPS HANYA aktif saat dinas (Check-in s.d. Check-out)
// 2. Android Foreground Service dengan Notifikasi Sticky Berkelanjutan
// 3. Deteksi Fake GPS / Mock Location (Koordinat palsu otomatis ditolak)
// 4. Cadence Real-time: Pengiriman koordinat berkala ke tabel location_logs
// 5. Broadcast instan ke Web Admin Leaflet Live Map via Supabase Realtime CDC
class LocationTrackingService {
  static LocationTrackingService? _instance;
  static LocationTrackingService get instance => _instance ??= LocationTrackingService._();
  LocationTrackingService._();

  StreamSubscription<Position>? _positionStreamSubscription;
  Timer? _periodicFallbackTimer;
  int? _currentAttendanceId;
  bool _isRunning = false;
  Position? _lastValidPosition;

  bool get isRunning => _isRunning;
  Position? get lastValidPosition => _lastValidPosition;

  /// Meminta seluruh permission yang dibutuhkan sebelum menjalankan foreground service
  Future<bool> requestAllLocationPermissions() async {
    try {
      // 1. Permission Notifikasi (Wajib untuk Android 13+ Foreground Service)
      final notifStatus = await Permission.notification.status;
      if (!notifStatus.isGranted) {
        await Permission.notification.request();
      }

      // 2. Permission Lokasi Saat Aplikasi Digunakan (Fine Location)
      LocationPermission geolocatorPermission = await Geolocator.checkPermission();
      if (geolocatorPermission == LocationPermission.denied) {
        geolocatorPermission = await Geolocator.requestPermission();
        if (geolocatorPermission == LocationPermission.denied) {
          debugPrint('[GPS Service] Izin lokasi ditolak pengguna.');
          return false;
        }
      }

      if (geolocatorPermission == LocationPermission.deniedForever) {
        debugPrint('[GPS Service] Izin lokasi dinonaktifkan permanen di sistem.');
        return false;
      }

      // 3. Permission Background Location (Lokasi Latar Belakang)
      if (defaultTargetPlatform == TargetPlatform.android) {
        final bgStatus = await Permission.locationAlways.status;
        if (!bgStatus.isGranted) {
          await Permission.locationAlways.request();
        }
      }

      return true;
    } catch (e) {
      debugPrint('[GPS Service] Error meminta permission: $e');
      return false;
    }
  }

  /// Mulai Pelacakan GPS Dinas (Hanya aktif selama dinas piket berlangsung)
  Future<void> startTracking({required int attendanceId}) async {
    if (_isRunning) return;

    final hasPermission = await requestAllLocationPermissions();
    if (!hasPermission) {
      debugPrint('[GPS Service] Tidak dapat memulai pelacakan tanpa izin lokasi.');
      return;
    }

    _currentAttendanceId = attendanceId;
    _isRunning = true;

    debugPrint('[GPS Service] Memulai Android Foreground Tracking untuk attendanceId: $attendanceId');

    // 1. Konfigurasi Android Foreground Service Settings
    late final LocationSettings locationSettings;

    if (defaultTargetPlatform == TargetPlatform.android) {
      locationSettings = AndroidSettings(
        accuracy: LocationAccuracy.high,
        distanceFilter: 10, // Rekam jika personil berpindah minimal 10 meter
        forceLocationManager: false,
        intervalDuration: const Duration(seconds: 30),
        foregroundNotificationConfig: const ForegroundNotificationConfig(
          notificationTitle: 'Satpol PP Indramayu - Siaga Patroli',
          notificationText: 'Sedang Berdinas Piket (GPS Tracking Latar Belakang Aktif)',
          enableWakeLock: true,
          setOngoing: true,
        ),
      );
    } else {
      locationSettings = const LocationSettings(
        accuracy: LocationAccuracy.high,
        distanceFilter: 10,
      );
    }

    // 2. Dengarkan Stream Pergerakan GPS
    try {
      _positionStreamSubscription?.cancel();
      _positionStreamSubscription = Geolocator.getPositionStream(
        locationSettings: locationSettings,
      ).listen(
        (Position position) {
          _handleNewPosition(position);
        },
        onError: (err) {
          debugPrint('[GPS Service] Stream error: $err');
        },
      );
    } catch (e) {
      debugPrint('[GPS Service] Gagal memulai getPositionStream: $e');
    }

    // 3. Rekam Titik Posisi Pertama Segera
    _recordCurrentPosition();

    // 4. Timer Berkala Fallback (Memastikan koordinat tetap terkirim tiap 45 detik saat stasioner)
    _periodicFallbackTimer?.cancel();
    _periodicFallbackTimer = Timer.periodic(const Duration(seconds: 45), (timer) {
      _recordCurrentPosition();
    });
  }

  /// Proses dan Validasi Posisi GPS Baru
  void _handleNewPosition(Position position) {
    if (!_isRunning || _currentAttendanceId == null) return;

    // VALIDASI ANTI-FAKE GPS (ANTI-MOCK LOCATION)
    if (position.isMocked) {
      debugPrint('[Anti-Mock Warning] Koordinat PALSU (Mock GPS) terdeteksi! Titik dibuang: ${position.latitude}, ${position.longitude}');
      return;
    }

    _lastValidPosition = position;
    _sendLocationToSupabase(position);
  }

  Future<void> _recordCurrentPosition() async {
    if (!_isRunning || _currentAttendanceId == null) return;

    try {
      final position = await Geolocator.getCurrentPosition(
        desiredAccuracy: LocationAccuracy.high,
        timeLimit: const Duration(seconds: 12),
      );

      _handleNewPosition(position);
    } catch (e) {
      debugPrint('[GPS Service] Gagal mengambil posisi saat ini: $e');
    }
  }

  /// Kirim Koordinat ke Supabase (Otomatis broadcast realtime ke Web Admin)
  Future<void> _sendLocationToSupabase(Position position) async {
    try {
      final supabase = Supabase.instance.client;
      await supabase.from('location_logs').insert({
        'attendance_id': _currentAttendanceId,
        'latitude': position.latitude,
        'longitude': position.longitude,
        'speed': position.speed,
        'accuracy': position.accuracy,
        'battery_level': 88, // Indikatif daya baterai perangkat
        'recorded_at': DateTime.now().toIso8601String(),
      });

      debugPrint('[GPS Service Realtime] Koordinat berhasil dikirim ke Command Center: ${position.latitude}, ${position.longitude} (Akurasi: ${position.accuracy}m)');
    } catch (e) {
      debugPrint('[GPS Service Realtime] Gagal mengirim log koordinat: $e');
    }
  }

  /// Hentikan Pelacakan GPS Dinas (Dipanggil saat Check-out atau Logout)
  void stopTracking() {
    _isRunning = false;
    _currentAttendanceId = null;
    _positionStreamSubscription?.cancel();
    _positionStreamSubscription = null;
    _periodicFallbackTimer?.cancel();
    _periodicFallbackTimer = null;
    _lastValidPosition = null;

    debugPrint('[GPS Service] Layanan pelacakan dinas dihentikan. Privasi personil dikembalikan penuh.');
  }
}
