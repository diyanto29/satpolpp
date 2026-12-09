import 'dart:convert';
import 'dart:io';

// ============================================================================
// [SKRIPSI - BAB 3 & 4] LAYANAN AI PELAPORAN SUARA (GROQ LLM DRAFTING)
// ============================================================================
// Mengirim transkrip hasil Speech-to-Text petugas ke endpoint Web Admin
// (`/api/ai/voice-report`) yang ditenagai Groq Llama 3.3 70B Versatile untuk
// menyusun draf laporan terstruktur (Kategori, Lokasi, Kronologi, Tindakan).
//
// URL server dapat diatur saat build/run via:
//   flutter run --dart-define=AI_API_BASE_URL=http://<IP_SERVER>:3000
class AiReportDraftResult {
  final String rawTranscript;
  final String category;
  final String locationName;
  final String description;
  final String actionTaken;
  final int llmMs;
  final int wordCount;
  final int completenessScore;

  const AiReportDraftResult({
    required this.rawTranscript,
    required this.category,
    required this.locationName,
    required this.description,
    required this.actionTaken,
    required this.llmMs,
    required this.wordCount,
    required this.completenessScore,
  });
}

class AiReportService {
  static const String _defaultBaseUrl = String.fromEnvironment(
    'AI_API_BASE_URL',
    defaultValue: 'http://10.0.2.2:3000',
  );

  /// Kirim transkrip suara ke Groq LLM via endpoint Next.js Admin Web
  static Future<AiReportDraftResult> generateStructuredDraft({
    required String transcript,
    String? customBaseUrl,
  }) async {
    final baseUrl = (customBaseUrl != null && customBaseUrl.trim().isNotEmpty)
        ? customBaseUrl.trim().replaceAll(RegExp(r'/$'), '')
        : _defaultBaseUrl;

    final uri = Uri.parse('$baseUrl/api/ai/voice-report');
    final client = HttpClient()..connectionTimeout = const Duration(seconds: 20);

    try {
      final request = await client.postUrl(uri);
      request.headers.set(HttpHeaders.contentTypeHeader, 'application/json; charset=utf-8');
      request.add(utf8.encode(jsonEncode({'transcript': transcript})));

      final response = await request.close().timeout(const Duration(seconds: 25));
      final body = await response.transform(utf8.decoder).join();

      if (response.statusCode != 200) {
        String msg = 'Server AI merespons kode ${response.statusCode}';
        try {
          final errJson = jsonDecode(body) as Map<String, dynamic>;
          if (errJson['error'] != null) msg = errJson['error'].toString();
        } catch (_) {}
        throw Exception(msg);
      }

      final data = jsonDecode(body) as Map<String, dynamic>;
      final draft = data['draft'] as Map<String, dynamic>? ?? {};
      final metrics = data['metrics'] as Map<String, dynamic>? ?? {};

      return AiReportDraftResult(
        rawTranscript: (data['raw_transcript'] ?? transcript).toString(),
        category: (draft['category'] ?? 'patroli_rutin').toString(),
        locationName: (draft['location_name'] ?? '').toString(),
        description: (draft['description'] ?? transcript).toString(),
        actionTaken: (draft['action_taken'] ?? '').toString(),
        llmMs: (metrics['llm_ms'] as num?)?.toInt() ?? 0,
        wordCount: (metrics['word_count'] as num?)?.toInt() ?? 0,
        completenessScore: (metrics['completeness_score'] as num?)?.toInt() ?? 0,
      );
    } finally {
      client.close(force: true);
    }
  }
}
