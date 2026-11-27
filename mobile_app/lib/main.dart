import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/date_symbol_data_local.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'core/constants/supabase_config.dart';
import 'core/theme/app_theme.dart';
import 'features/auth/presentation/login_screen.dart';
import 'features/auth/providers/auth_provider.dart';
import 'features/checkin/presentation/checkin_screen.dart';
import 'features/navigation/presentation/main_scaffold_screen.dart';
import 'features/report/presentation/create_report_screen.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // 1. Inisialisasi Format Tanggal Bahasa Indonesia
  await initializeDateFormatting('id_ID', null);

  // 2. Inisialisasi Supabase SDK
  await Supabase.initialize(
    url: SupabaseConfig.url,
    anonKey: SupabaseConfig.anonKey,
  );

  runApp(
    const ProviderScope(
      child: SatpolApp(),
    ),
  );
}

class SatpolApp extends ConsumerWidget {
  const SatpolApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final authState = ref.watch(authProvider);

    final router = GoRouter(
      initialLocation: authState.isAuthenticated ? '/home' : '/login',
      routes: [
        GoRoute(
          path: '/login',
          builder: (context, state) => const LoginScreen(),
        ),
        GoRoute(
          path: '/home',
          builder: (context, state) => const MainScaffoldScreen(),
        ),
        GoRoute(
          path: '/checkin',
          builder: (context, state) => const CheckinScreen(),
        ),
        GoRoute(
          path: '/create-report',
          builder: (context, state) => const CreateReportScreen(),
        ),
      ],
      redirect: (context, state) {
        if (authState.isLoading) return null;
        final loggedIn = authState.isAuthenticated;
        final isLoggingIn = state.matchedLocation == '/login';

        if (!loggedIn && !isLoggingIn) return '/login';
        if (loggedIn && isLoggingIn) return '/home';
        return null;
      },
    );

    return MaterialApp.router(
      title: 'Satpol PP Indramayu',
      theme: AppTheme.lightTheme,
      debugShowCheckedModeBanner: false,
      routerConfig: router,
    );
  }
}
