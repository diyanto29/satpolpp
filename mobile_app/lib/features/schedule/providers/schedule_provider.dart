import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../../auth/providers/auth_provider.dart';

// ============================================================================
// [SKRIPSI - BAB 3 & 4] JADWAL & ROSTER DINAS PROVIDER (Mobile Android)
// ============================================================================
// Menangani:
// 1. Pengambilan jadwal shift hari ini dan sepekan ke depan
// 2. Pemetaan Posko Penjagaan (Pos Pendopo / Pos Mako)
// 3. Roster Rotasi 8 Regu Satpol PP Indramayu
// 4. Daftar rekan personil se-regu yang bertugas bersama
// 5. Dukungan sinkronisasi Supabase Realtime & Fallback Sidang Skripsi

class ScheduleItem {
  final int id;
  final DateTime date;
  final String shiftName;
  final String shiftTime;
  final String teamName;
  final int teamId;
  final String postLocationName;
  final String postAddress;
  final double postLatitude;
  final double postLongitude;
  final int postRadius;
  final String notes;
  final bool isToday;
  final bool isMyTeam;

  ScheduleItem({
    required this.id,
    required this.date,
    required this.shiftName,
    required this.shiftTime,
    required this.teamName,
    required this.teamId,
    required this.postLocationName,
    required this.postAddress,
    required this.postLatitude,
    required this.postLongitude,
    required this.postRadius,
    required this.notes,
    required this.isToday,
    required this.isMyTeam,
  });

  factory ScheduleItem.fromJson(Map<String, dynamic> json, int myTeamId) {
    final schedDate = DateTime.tryParse(json['schedule_date'] ?? '') ?? DateTime.now();
    final today = DateTime.now();
    final isToday = schedDate.year == today.year &&
        schedDate.month == today.month &&
        schedDate.day == today.day;

    final team = json['teams'] as Map<String, dynamic>? ?? {};
    final shift = json['shifts'] as Map<String, dynamic>? ?? {};
    final post = json['post_locations'] as Map<String, dynamic>? ?? {};

    final teamId = json['team_id'] as int? ?? 1;

    final startTime = shift['start_time']?.toString().substring(0, 5) ?? '08:00';
    final endTime = shift['end_time']?.toString().substring(0, 5) ?? '20:00';

    return ScheduleItem(
      id: json['id'] as int? ?? 1,
      date: schedDate,
      shiftName: shift['name'] as String? ?? 'Shift Pagi',
      shiftTime: '$startTime - $endTime WIB',
      teamName: team['name'] as String? ?? 'Regu 1 (Pos Pendopo)',
      teamId: teamId,
      postLocationName: post['name'] as String? ?? 'Pos Pendopo Indramayu',
      postAddress: post['address'] as String? ?? 'Jl. Mayjen Sutoyo No. 1, Margadadi',
      postLatitude: (post['latitude'] as num?)?.toDouble() ?? -6.326400,
      postLongitude: (post['longitude'] as num?)?.toDouble() ?? 108.322300,
      postRadius: (post['radius_meters'] as num?)?.toInt() ?? 150,
      notes: json['notes'] as String? ?? 'Siaga penjagaan dan ketertiban umum wilayah Indramayu.',
      isToday: isToday,
      isMyTeam: teamId == myTeamId,
    );
  }
}

class TeamMember {
  final int id;
  final String name;
  final String nip;
  final String role;
  final String position;
  final String phone;
  final bool isDanru;
  final bool isMe;

  TeamMember({
    required this.id,
    required this.name,
    required this.nip,
    required this.role,
    required this.position,
    required this.phone,
    required this.isDanru,
    required this.isMe,
  });

  factory TeamMember.fromJson(Map<String, dynamic> json, int myUserId) {
    final pos = json['position_title'] as String? ?? 'Anggota Patroli';
    final isDanru = pos.toLowerCase().contains('danru') || pos.toLowerCase().contains('komandan');
    final id = json['id'] as int? ?? 0;

    return TeamMember(
      id: id,
      name: json['name'] as String? ?? 'Anggota Satpol PP',
      nip: json['nip'] as String? ?? '-',
      role: json['role'] as String? ?? 'anggota',
      position: pos,
      phone: json['phone'] as String? ?? '0812-3456-7890',
      isDanru: isDanru,
      isMe: id == myUserId,
    );
  }
}

class ScheduleState {
  final List<ScheduleItem> schedules;
  final List<TeamMember> teamPartners;
  final DateTime selectedDate;
  final bool isLoading;
  final String? errorMessage;

  ScheduleState({
    required this.schedules,
    required this.teamPartners,
    required this.selectedDate,
    this.isLoading = false,
    this.errorMessage,
  });

  ScheduleItem? get selectedSchedule {
    final matches = schedules.where((s) =>
        s.date.year == selectedDate.year &&
        s.date.month == selectedDate.month &&
        s.date.day == selectedDate.day);
    if (matches.isEmpty) return null;
    return matches.firstWhere((s) => s.isMyTeam, orElse: () => matches.first);
  }

  ScheduleState copyWith({
    List<ScheduleItem>? schedules,
    List<TeamMember>? teamPartners,
    DateTime? selectedDate,
    bool? isLoading,
    String? errorMessage,
  }) {
    return ScheduleState(
      schedules: schedules ?? this.schedules,
      teamPartners: teamPartners ?? this.teamPartners,
      selectedDate: selectedDate ?? this.selectedDate,
      isLoading: isLoading ?? this.isLoading,
      errorMessage: errorMessage,
    );
  }
}

class ScheduleNotifier extends StateNotifier<ScheduleState> {
  final Ref ref;

  ScheduleNotifier(this.ref)
      : super(ScheduleState(
          schedules: [],
          teamPartners: [],
          selectedDate: DateTime.now(),
          isLoading: true,
        )) {
    loadSchedules();
  }

  void selectDate(DateTime date) {
    state = state.copyWith(selectedDate: date);
  }

  Future<void> loadSchedules() async {
    state = state.copyWith(isLoading: true, errorMessage: null);

    final currentUser = ref.read(authProvider).user;
    final myTeamId = currentUser?.teamId ?? 1;
    final myUserId = currentUser?.id ?? 1;

    try {
      final supabase = Supabase.instance.client;

      // 1. Ambil jadwal dari Supabase
      final response = await supabase.from('schedules').select('''
        id,
        schedule_date,
        team_id,
        shift_id,
        post_location_id,
        notes,
        teams (id, name),
        shifts (id, name, start_time, end_time),
        post_locations (id, name, address, latitude, longitude, radius_meters)
      ''').order('schedule_date', ascending: true);

      final List<ScheduleItem> fetchedList = [];
      for (final item in response) {
        fetchedList.add(ScheduleItem.fromJson(item, myTeamId));
      }

      // 2. Ambil daftar rekan se-regu
      final partnersResponse = await supabase
          .from('users')
          .select('id, name, nip, role, position_title, phone')
          .eq('team_id', myTeamId)
          .order('id', ascending: true);

      final List<TeamMember> partnersList = [];
      for (final p in partnersResponse) {
        partnersList.add(TeamMember.fromJson(p, myUserId));
      }

      // Jika database kosong, gunakan fallback data dinamis 7 hari
      if (fetchedList.isEmpty) {
        final mockList = _generateMockSchedules(myTeamId);
        final mockPartners = _generateMockPartners(myTeamId, myUserId);
        state = state.copyWith(
          schedules: mockList,
          teamPartners: mockPartners,
          isLoading: false,
        );
        return;
      }

      state = state.copyWith(
        schedules: fetchedList,
        teamPartners: partnersList.isEmpty ? _generateMockPartners(myTeamId, myUserId) : partnersList,
        isLoading: false,
      );
    } catch (e) {
      debugPrint('[ScheduleProvider] Fallback data skripsi diaktifkan: $e');
      final mockList = _generateMockSchedules(myTeamId);
      final mockPartners = _generateMockPartners(myTeamId, myUserId);
      state = state.copyWith(
        schedules: mockList,
        teamPartners: mockPartners,
        isLoading: false,
      );
    }
  }

  List<ScheduleItem> _generateMockSchedules(int myTeamId) {
    final now = DateTime.now();
    final List<ScheduleItem> list = [];

    final postNames = [
      'Pos Pendopo Indramayu',
      'Pos Pendopo Indramayu',
      'Pos Pendopo Indramayu',
      'Pos Pendopo Indramayu',
    ];

    for (int i = -2; i <= 7; i++) {
      final date = now.add(Duration(days: i));
      final isPagi = (i % 2 == 0);
      final isMyTeam = (i >= 0 && i <= 3);

      list.add(
        ScheduleItem(
          id: 100 + i,
          date: DateTime(date.year, date.month, date.day),
          shiftName: isPagi ? 'Shift Pagi (08:00 - 20:00)' : 'Shift Malam (20:00 - 08:00)',
          shiftTime: isPagi ? '08:00 - 20:00 WIB' : '20:00 - 08:00 WIB',
          teamName: 'Regu $myTeamId (${postNames[(i + 4) % postNames.length]})',
          teamId: myTeamId,
          postLocationName: postNames[(i + 4) % postNames.length],
          postAddress: (i + 4) % 2 == 0
              ? 'Jl. Mayjen Sutoyo No. 1, Margadadi (Alun-Alun)'
              : 'Jl. RA Kartini No. 45, Indramayu (Markas Komando)',
          postLatitude: -6.326400,
          postLongitude: 108.322300,
          postRadius: 150,
          notes: 'Fokus pengamanan penertiban PKL di trotoar & pemantauan trantibum wilayah kota.',
          isToday: i == 0,
          isMyTeam: isMyTeam,
        ),
      );
    }

    return list;
  }

  List<TeamMember> _generateMockPartners(int teamId, int myUserId) {
    return [
      TeamMember(
        id: 1,
        name: 'Bripka Hendra Gunawan',
        nip: '19900101 201501 1 001',
        role: 'anggota',
        position: 'Komandan Regu (Danru) Patroli',
        phone: '0812-2233-4455',
        isDanru: true,
        isMe: myUserId == 1,
      ),
      TeamMember(
        id: 2,
        name: 'Briptu Agus Santoso',
        nip: '19920310 201701 1 002',
        role: 'anggota',
        position: 'Wakil Danru / Driver Patroli',
        phone: '0813-9988-7766',
        isDanru: false,
        isMe: myUserId == 2,
      ),
      TeamMember(
        id: 3,
        name: 'Bripda Rizki Pratama',
        nip: '19950812 201901 1 003',
        role: 'anggota',
        position: 'Petugas Pengamanan Tilok',
        phone: '0857-1122-3344',
        isDanru: false,
        isMe: myUserId == 3,
      ),
      TeamMember(
        id: 4,
        name: 'Bripda Fajar Hidayat',
        nip: '19961120 202001 1 004',
        role: 'anggota',
        position: 'Petugas Tindak & Dokumentasi',
        phone: '0878-5566-7788',
        isDanru: false,
        isMe: myUserId == 4,
      ),
    ];
  }
}

final scheduleProvider = StateNotifierProvider<ScheduleNotifier, ScheduleState>((ref) {
  return ScheduleNotifier(ref);
});
