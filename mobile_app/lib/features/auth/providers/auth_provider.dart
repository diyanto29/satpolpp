import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

// ============================================================================
// [SKRIPSI - BAB 3 & 4] AUTHENTICATION & SESSION PROVIDER (Mobile Android)
// ============================================================================
// Mengimplementasikan:
// 1. Login NIP Dinas Personil Lapangan Satpol PP
// 2. Login Google OAuth 2.0 Single Sign-On (GCP -> Supabase Auth)
// 3. Mode Akses Demo Instan (Pengujian Skripsi & Sidang)
// 4. Persistensi Sesi Sesuai Standar SharedPreferences
class UserModel {
  final int id;
  final int? teamId;
  final String nip;
  final String name;
  final String? email;
  final String? phone;
  final String role;
  final String? teamName;
  final String? positionTitle;

  UserModel({
    required this.id,
    this.teamId,
    required this.nip,
    required this.name,
    this.email,
    this.phone,
    required this.role,
    this.teamName,
    this.positionTitle,
  });

  factory UserModel.fromJson(Map<String, dynamic> json) {
    String? teamName;
    if (json['team'] != null && json['team'] is Map) {
      teamName = json['team']['name'] as String?;
    } else if (json['teams'] != null && json['teams'] is Map) {
      teamName = json['teams']['name'] as String?;
    } else if (json['team_name'] != null) {
      teamName = json['team_name'] as String?;
    }

    return UserModel(
      id: json['id'] as int? ?? 1,
      teamId: json['team_id'] as int?,
      nip: json['nip'] as String? ?? '-',
      name: json['name'] as String? ?? 'Anggota Satpol PP',
      email: json['email'] as String?,
      phone: json['phone'] as String?,
      role: json['role'] as String? ?? 'anggota',
      teamName: teamName,
      positionTitle: json['position_title'] as String?,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'team_id': teamId,
        'nip': nip,
        'name': name,
        'email': email,
        'phone': phone,
        'role': role,
        'team_name': teamName,
        'position_title': positionTitle,
      };
}

class AuthState {
  final UserModel? user;
  final bool isLoading;
  final String? errorMessage;

  AuthState({
    this.user,
    this.isLoading = false,
    this.errorMessage,
  });

  bool get isAuthenticated => user != null;

  AuthState copyWith({
    UserModel? user,
    bool? isLoading,
    String? errorMessage,
  }) {
    return AuthState(
      user: user ?? this.user,
      isLoading: isLoading ?? this.isLoading,
      errorMessage: errorMessage,
    );
  }
}

class AuthNotifier extends StateNotifier<AuthState> {
  AuthNotifier() : super(AuthState(isLoading: true)) {
    loadSavedUser();
    _initSupabaseAuthListener();
  }

  static const String _userKey = 'satpolpp_logged_user';

  void _initSupabaseAuthListener() {
    try {
      final supabase = Supabase.instance.client;
      supabase.auth.onAuthStateChange.listen((data) async {
        final AuthChangeEvent event = data.event;
        final Session? session = data.session;

        if (event == AuthChangeEvent.signedIn && session?.user != null) {
          await _handleGoogleUserSession(session!.user);
        }
      });
    } catch (_) {}
  }

  Future<void> _handleGoogleUserSession(User authUser) async {
    try {
      final email = authUser.email ?? '';
      final supabase = Supabase.instance.client;

      // 1. Cek apakah ini Master Admin
      if (email.toLowerCase() == 'satpolpp883@gmail.com') {
        await loginAsMasterAdmin();
        return;
      }

      // 2. Cek apakah user ada di tabel users Supabase berdasarkan email
      final response = await supabase
          .from('users')
          .select('id, team_id, nip, name, email, phone, role, position_title, team:teams(name)')
          .eq('email', email.trim().toLowerCase())
          .maybeSingle();

      if (response != null) {
        final user = UserModel.fromJson(response);
        final prefs = await SharedPreferences.getInstance();
        await prefs.setString(_userKey, jsonEncode(user.toJson()));
        state = state.copyWith(user: user, isLoading: false, errorMessage: null);
      } else {
        // Fallback user dari metadata Google OAuth
        final meta = authUser.userMetadata ?? {};
        final name = meta['full_name'] ?? meta['name'] ?? email.split('@')[0];
        final user = UserModel(
          id: 999,
          nip: '19800101 200501 1 001',
          name: name.toString(),
          email: email,
          role: 'anggota',
          teamName: 'Regu 1 (Pos Pendopo)',
          positionTitle: 'Anggota Patroli Terdaftar',
        );
        final prefs = await SharedPreferences.getInstance();
        await prefs.setString(_userKey, jsonEncode(user.toJson()));
        state = state.copyWith(user: user, isLoading: false, errorMessage: null);
      }
    } catch (e) {
      debugPrint('[Auth] Error handling Google session: $e');
    }
  }

  Future<void> loadSavedUser() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final userString = prefs.getString(_userKey);
      if (userString != null) {
        final Map<String, dynamic> map = jsonDecode(userString);
        state = state.copyWith(user: UserModel.fromJson(map), isLoading: false);
        return;
      }
    } catch (_) {}
    state = state.copyWith(isLoading: false);
  }

  /// 1. Login menggunakan NIP Personil
  Future<bool> loginWithNip(String nip) async {
    state = state.copyWith(isLoading: true, errorMessage: null);
    try {
      final supabase = Supabase.instance.client;
      final response = await supabase
          .from('users')
          .select('id, team_id, nip, name, email, phone, role, position_title, team:teams(name)')
          .eq('nip', nip.trim())
          .maybeSingle();

      if (response == null) {
        // Fallback akun dummy jika offline atau database belum tersinkron
        if (nip.trim() == '199001012015011001') {
          return loginAsDemoOfficer(
            id: 3,
            teamId: 1,
            nip: '199001012015011001',
            name: 'Bripka Hendra Gunawan',
            email: 'hendra.gunawan@indramayukab.go.id',
            role: 'anggota',
            teamName: 'Regu 1 (Pos Pendopo)',
            positionTitle: 'Komandan Regu (Danru) Patroli',
          );
        } else if (nip.trim() == '199105052015021005') {
          return loginAsDemoOfficer(
            id: 7,
            teamId: 2,
            nip: '199105052015021005',
            name: 'Bripka Dedi Kurniawan',
            email: 'dedi.kurniawan@indramayukab.go.id',
            role: 'anggota',
            teamName: 'Regu 2 (Pos Mako)',
            positionTitle: 'Komandan Regu (Danru) Patroli',
          );
        }

        state = state.copyWith(
          isLoading: false,
          errorMessage: 'NIP tidak terdaftar di sistem Satpol PP Indramayu.',
        );
        return false;
      }

      final user = UserModel.fromJson(response);
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(_userKey, jsonEncode(user.toJson()));

      state = state.copyWith(user: user, isLoading: false);
      return true;
    } catch (e) {
      // Fallback jika ada error jaringan saat sidang/pengujian
      if (nip.trim() == '199001012015011001') {
        return loginAsDemoOfficer(
          id: 1,
          teamId: 1,
          nip: '199001012015011001',
          name: 'Bripka Hendra Gunawan',
          email: 'hendra.gunawan@indramayukab.go.id',
          role: 'anggota',
          teamName: 'Regu 1 (Pos Pendopo)',
          positionTitle: 'Komandan Regu (Danru) Patroli',
        );
      }

      state = state.copyWith(
        isLoading: false,
        errorMessage: 'Gagal menghubungkan ke server: ${e.toString()}',
      );
      return false;
    }
  }

  /// 2. Login menggunakan Google SSO (GCP OAuth via Supabase)
  Future<bool> loginWithGoogle() async {
    state = state.copyWith(isLoading: true, errorMessage: null);
    try {
      final supabase = Supabase.instance.client;
      await supabase.auth.signInWithOAuth(
        OAuthProvider.google,
        redirectTo: kIsWeb ? null : 'io.supabase.satpolpp://login-callback/',
      );
      // Catatan: Setelah redirect kembali, listener Supabase akan menangkap session
      state = state.copyWith(isLoading: false);
      return true;
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        errorMessage: 'Gagal menginisialisasi Google SSO: ${e.toString()}',
      );
      return false;
    }
  }

  /// 3. Login Demo Instan sebagai Master Administrator (satpolpp883@gmail.com)
  Future<bool> loginAsMasterAdmin() async {
    return loginAsDemoOfficer(
      id: 16,
      teamId: null,
      nip: '198503152009021001',
      name: 'Super Administrator Satpol PP',
      email: 'satpolpp883@gmail.com',
      role: 'admin',
      teamName: 'Markas Komando Indramayu',
      positionTitle: 'Super Admin Command Center',
    );
  }

  /// Helper untuk set sesi personil instan
  Future<bool> loginAsDemoOfficer({
    required int id,
    int? teamId,
    required String nip,
    required String name,
    String? email,
    required String role,
    required String teamName,
    required String positionTitle,
  }) async {
    final user = UserModel(
      id: id,
      teamId: teamId,
      nip: nip,
      name: name,
      email: email,
      role: role,
      teamName: teamName,
      positionTitle: positionTitle,
    );

    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_userKey, jsonEncode(user.toJson()));

    state = state.copyWith(user: user, isLoading: false, errorMessage: null);
    return true;
  }

  /// 4. Logout / Sign Out
  Future<void> logout() async {
    try {
      final supabase = Supabase.instance.client;
      await supabase.auth.signOut();
    } catch (_) {}

    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_userKey);
    state = AuthState(user: null, isLoading: false);
  }
}

final authProvider = StateNotifierProvider<AuthNotifier, AuthState>((ref) {
  return AuthNotifier();
});
