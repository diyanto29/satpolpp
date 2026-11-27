import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

// ============================================================================
// [SKRIPSI - BAB 3 & 4] EMERGENCY SOS STATE & PROVIDER
// ============================================================================
// Menangani status darurat personil:
// 1. Mengirim sinyal SOS darurat ke Supabase PostgreSQL emergency_alerts
// 2. Melacak apakah status SOS sedang aktif (Two-Way Lifecycle)
// 3. Menyediakan fungsi resolusi status aman ("Tandai Situasi Aman / Batalkan SOS")
// 4. Sinkronisasi status darurat real-time dengan Web Admin Command Center

class EmergencyState {
  final bool isActive;
  final int? activeAlertId;
  final double? latitude;
  final double? longitude;
  final DateTime? triggeredAt;
  final bool isSending;
  final bool isResolving;
  final String? errorMessage;

  const EmergencyState({
    this.isActive = false,
    this.activeAlertId,
    this.latitude,
    this.longitude,
    this.triggeredAt,
    this.isSending = false,
    this.isResolving = false,
    this.errorMessage,
  });

  EmergencyState copyWith({
    bool? isActive,
    int? activeAlertId,
    double? latitude,
    double? longitude,
    DateTime? triggeredAt,
    bool? isSending,
    bool? isResolving,
    String? errorMessage,
  }) {
    return EmergencyState(
      isActive: isActive ?? this.isActive,
      activeAlertId: activeAlertId ?? this.activeAlertId,
      latitude: latitude ?? this.latitude,
      longitude: longitude ?? this.longitude,
      triggeredAt: triggeredAt ?? this.triggeredAt,
      isSending: isSending ?? this.isSending,
      isResolving: isResolving ?? this.isResolving,
      errorMessage: errorMessage,
    );
  }
}

class EmergencyNotifier extends StateNotifier<EmergencyState> {
  EmergencyNotifier() : super(const EmergencyState());

  /// Memicu sinyal darurat SOS ke Supabase
  Future<bool> triggerEmergency({
    required int attendanceId,
    required double latitude,
    required double longitude,
    String message = '🚨 DARURAT! Personil butuh bantuan segera di lapangan Indramayu!',
  }) async {
    state = state.copyWith(isSending: true, errorMessage: null);
    try {
      final supabase = Supabase.instance.client;
      final res = await supabase.from('emergency_alerts').insert({
        'attendance_id': attendanceId,
        'latitude': latitude,
        'longitude': longitude,
        'message': message,
        'is_resolved': false,
      }).select().single();

      final id = res['id'] as int;
      state = state.copyWith(
        isActive: true,
        activeAlertId: id,
        latitude: latitude,
        longitude: longitude,
        triggeredAt: DateTime.now(),
        isSending: false,
      );
      return true;
    } catch (e) {
      state = state.copyWith(isSending: false, errorMessage: e.toString());
      return false;
    }
  }

  /// Menandai situasi telah aman / membatalkan status darurat
  Future<bool> resolveEmergency() async {
    state = state.copyWith(isResolving: true, errorMessage: null);
    try {
      if (state.activeAlertId != null) {
        final supabase = Supabase.instance.client;
        await supabase
            .from('emergency_alerts')
            .update({'is_resolved': true})
            .eq('id', state.activeAlertId!);
      }

      state = state.copyWith(
        isActive: false,
        activeAlertId: null,
        isResolving: false,
      );
      return true;
    } catch (e) {
      state = state.copyWith(isResolving: false, errorMessage: e.toString());
      return false;
    }
  }

  /// Cek apakah personil memiliki sinyal darurat yang belum diresolusi
  Future<void> checkActiveAlertForAttendance(int attendanceId) async {
    try {
      final supabase = Supabase.instance.client;
      final res = await supabase
          .from('emergency_alerts')
          .select()
          .eq('attendance_id', attendanceId)
          .eq('is_resolved', false)
          .order('created_at', ascending: false)
          .limit(1)
          .maybeSingle();

      if (res != null) {
        state = state.copyWith(
          isActive: true,
          activeAlertId: res['id'] as int,
          latitude: (res['latitude'] as num).toDouble(),
          longitude: (res['longitude'] as num).toDouble(),
          triggeredAt: DateTime.tryParse(res['created_at'] ?? ''),
        );
      }
    } catch (_) {}
  }
}

final emergencyProvider =
    StateNotifierProvider<EmergencyNotifier, EmergencyState>((ref) {
  return EmergencyNotifier();
});

