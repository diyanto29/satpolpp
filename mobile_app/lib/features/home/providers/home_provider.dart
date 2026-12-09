import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../../auth/providers/auth_provider.dart';

// ============================================================================
// [SKRIPSI - BAB 3 & 4] HOME & DASHBOARD PROVIDER (Mobile Android)
// ============================================================================
// Mengelola data operasional dinas personil:
// 1. Jadwal Shift & Lokasi Posko Hari Ini (Pos Pendopo / Pos Mako)
// 2. Status Presensi Geofencing Aktif
// 3. Linimasa Laporan Penindakan Lapangan Terbaru
// 4. Metrik Status Pelacakan GPS Dinas
class ScheduleInfo {
  final int id;
  final String date;
  final String shiftName;
  final String startTime;
  final String endTime;
  final int postLocationId;
  final String postName;
  final double postLat;
  final double postLng;
  final int allowedRadius;

  ScheduleInfo({
    required this.id,
    required this.date,
    required this.shiftName,
    required this.startTime,
    required this.endTime,
    required this.postLocationId,
    required this.postName,
    required this.postLat,
    required this.postLng,
    required this.allowedRadius,
  });

  factory ScheduleInfo.fromJson(Map<String, dynamic> json) {
    final shift = json['shift'] as Map<String, dynamic>? ?? {};
    final post = json['post_location'] as Map<String, dynamic>? ?? {};

    return ScheduleInfo(
      id: json['id'] as int? ?? 1,
      date: json['schedule_date'] as String? ?? DateFormat('yyyy-MM-dd').format(DateTime.now()),
      shiftName: shift['name'] as String? ?? 'Shift Pagi',
      startTime: shift['start_time'] as String? ?? '08:00',
      endTime: shift['end_time'] as String? ?? '20:00',
      postLocationId: json['post_location_id'] as int? ?? 1,
      postName: post['name'] as String? ?? 'Pos Pendopo Indramayu',
      postLat: (post['latitude'] as num?)?.toDouble() ?? -6.32620000,
      postLng: (post['longitude'] as num?)?.toDouble() ?? 108.32350000,
      allowedRadius: post['radius_meters'] as int? ?? 150,
    );
  }
}

class AttendanceInfo {
  final int id;
  final int scheduleId;
  final DateTime checkInTime;
  final double checkInLat;
  final double checkInLng;
  final String status;
  final String postName;

  AttendanceInfo({
    required this.id,
    required this.scheduleId,
    required this.checkInTime,
    required this.checkInLat,
    required this.checkInLng,
    required this.status,
    this.postName = 'Pos Pendopo Indramayu',
  });

  factory AttendanceInfo.fromJson(Map<String, dynamic> json) {
    return AttendanceInfo(
      id: json['id'] as int,
      scheduleId: json['schedule_id'] as int? ?? 1,
      checkInTime: json['check_in_time'] != null
          ? DateTime.parse(json['check_in_time'] as String)
          : DateTime.now(),
      checkInLat: (json['check_in_lat'] as num?)?.toDouble() ?? -6.3262,
      checkInLng: (json['check_in_lng'] as num?)?.toDouble() ?? 108.3235,
      status: json['status'] as String? ?? 'active',
      postName: json['post_name'] as String? ?? 'Pos Pendopo Indramayu',
    );
  }
}

class ReportItem {
  final int id;
  final String category;
  final String locationName;
  final String description;
  final String? photoPath;
  final String status;
  final String time;

  ReportItem({
    required this.id,
    required this.category,
    required this.locationName,
    required this.description,
    this.photoPath,
    required this.status,
    required this.time,
  });

  factory ReportItem.fromJson(Map<String, dynamic> json) {
    DateTime createdAt = DateTime.now();
    if (json['created_at'] != null) {
      createdAt = DateTime.tryParse(json['created_at'].toString()) ?? DateTime.now();
    }

    return ReportItem(
      id: json['id'] as int? ?? 0,
      category: json['category'] as String? ?? 'penertiban_pkl',
      locationName: json['location_name'] as String? ?? 'Pasar Baru Indramayu',
      description: json['description'] as String? ?? 'Patroli penertiban lapangan.',
      photoPath: json['photo_path'] as String?,
      status: json['status'] as String? ?? 'pending',
      time: DateFormat('HH:mm').format(createdAt),
    );
  }
}

class HomeDashboardState {
  final bool isLoading;
  final ScheduleInfo? todaySchedule;
  final AttendanceInfo? activeAttendance;
  final List<ReportItem> recentReports;
  final String? errorMessage;
  final double liveLat;
  final double liveLng;
  final double liveSpeed;
  final double liveAccuracy;

  HomeDashboardState({
    this.isLoading = true,
    this.todaySchedule,
    this.activeAttendance,
    this.recentReports = const [],
    this.errorMessage,
    this.liveLat = -6.3262,
    this.liveLng = 108.3235,
    this.liveSpeed = 0.0,
    this.liveAccuracy = 4.2,
  });

  bool get isPiketActive => activeAttendance != null;

  HomeDashboardState copyWith({
    bool? isLoading,
    ScheduleInfo? todaySchedule,
    AttendanceInfo? activeAttendance,
    bool clearActiveAttendance = false,
    List<ReportItem>? recentReports,
    String? errorMessage,
    double? liveLat,
    double? liveLng,
    double? liveSpeed,
    double? liveAccuracy,
  }) {
    return HomeDashboardState(
      isLoading: isLoading ?? this.isLoading,
      todaySchedule: todaySchedule ?? this.todaySchedule,
      activeAttendance: clearActiveAttendance
          ? null
          : (activeAttendance ?? this.activeAttendance),
      recentReports: recentReports ?? this.recentReports,
      errorMessage: errorMessage ?? this.errorMessage,
      liveLat: liveLat ?? this.liveLat,
      liveLng: liveLng ?? this.liveLng,
      liveSpeed: liveSpeed ?? this.liveSpeed,
      liveAccuracy: liveAccuracy ?? this.liveAccuracy,
    );
  }
}

class HomeDashboardNotifier extends StateNotifier<HomeDashboardState> {
  final Ref ref;
  HomeDashboardNotifier(this.ref) : super(HomeDashboardState()) {
    refresh();
  }

  Future<void> refresh() async {
    state = state.copyWith(isLoading: true, errorMessage: null);
    final user = ref.read(authProvider).user;
    if (user == null) {
      state = state.copyWith(isLoading: false);
      return;
    }

    try {
      final supabase = Supabase.instance.client;
      final todayStr = DateFormat('yyyy-MM-dd').format(DateTime.now());

      // 1. Ambil Jadwal Hari Ini
      ScheduleInfo? schedule;
      try {
        final schedData = await supabase
            .from('schedules')
            .select('''
              id,
              schedule_date,
              post_location_id,
              shift:shifts(name, start_time, end_time),
              post_location:post_locations(name, latitude, longitude, radius_meters)
            ''')
            .order('id', ascending: false)
            .limit(1)
            .maybeSingle();

        if (schedData != null) {
          schedule = ScheduleInfo.fromJson(schedData);
        }
      } catch (_) {}

      // Fallback jadwal default (Pos Pendopo) jika belum ada jadwal di database
      schedule ??= ScheduleInfo(
        id: 1,
        date: todayStr,
        shiftName: 'Shift Pagi',
        startTime: '08:00',
        endTime: '20:00',
        postLocationId: 1,
        postName: user.teamId == 2 ? 'Pos Mako Satpol PP Indramayu' : 'Pos Pendopo Indramayu',
        postLat: user.teamId == 2 ? -6.33150000 : -6.32620000,
        postLng: user.teamId == 2 ? 108.32550000 : 108.32350000,
        allowedRadius: 150,
      );

      // 2. Ambil Presensi Aktif Personil
      AttendanceInfo? attendance;
      try {
        final attendData = await supabase
            .from('attendances')
            .select('id, schedule_id, check_in_time, check_in_lat, check_in_lng, status')
            .eq('user_id', user.id)
            .eq('status', 'active')
            .order('check_in_time', ascending: false)
            .limit(1)
            .maybeSingle();

        if (attendData != null) {
          attendance = AttendanceInfo.fromJson(attendData);
        }
      } catch (_) {}

      // 3. Ambil Laporan Lapangan Terbaru
      List<ReportItem> reports = [];
      try {
        final reportsData = await supabase
            .from('activity_reports')
            .select('id, category, location_name, description, photo_path, status, created_at')
            .order('created_at', ascending: false)
            .limit(5);

        reports = reportsData.map((e) => ReportItem.fromJson(e)).toList();
      } catch (_) {}

      // Fallback data contoh jika database laporan kosong
      if (reports.isEmpty) {
        reports = [
          ReportItem(
            id: 101,
            category: 'penertiban_pkl',
            locationName: 'Pasar Baru Indramayu (Jl. Sudirman)',
            description: 'Penertiban PKL di atas trotoar Jl. Sudirman • Bpk. Anwar.',
            photoPath: 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=800&q=80',
            status: 'verified',
            time: '10:40',
          ),
          ReportItem(
            id: 102,
            category: 'patroli_rutin',
            locationName: 'Taman Cimanuk Indramayu',
            description: 'Patroli Cipta Kondisi • Singgah 25 menit • Kondisi Tertib.',
            photoPath: null,
            status: 'verified',
            time: '09:15',
          ),
        ];
      }

      state = state.copyWith(
        isLoading: false,
        todaySchedule: schedule,
        activeAttendance: attendance,
        clearActiveAttendance: attendance == null,
        recentReports: reports,
      );
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        errorMessage: 'Gagal menyinkronkan status: ${e.toString()}',
      );
    }
  }

  void updateLiveGps({
    required double lat,
    required double lng,
    required double speed,
    required double accuracy,
  }) {
    state = state.copyWith(
      liveLat: lat,
      liveLng: lng,
      liveSpeed: speed,
      liveAccuracy: accuracy,
    );
  }

  void setActiveAttendance(AttendanceInfo? attendance) {
    state = state.copyWith(
      activeAttendance: attendance,
      clearActiveAttendance: attendance == null,
    );
  }
}

final homeDashboardProvider =
    StateNotifierProvider<HomeDashboardNotifier, HomeDashboardState>((ref) {
  return HomeDashboardNotifier(ref);
});
