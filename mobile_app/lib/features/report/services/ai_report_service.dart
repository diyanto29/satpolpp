import 'dart:convert';
import 'dart:io';
import 'package:shared_preferences/shared_preferences.dart';

// ============================================================================
// [SKRIPSI - BAB 3 & 4] LAYANAN AI PELAPORAN SUARA (GROQ LLM DRAFTING)
// ============================================================================
// Mendukung 2 jalur pemrosesan Groq Llama 3.3 70B Versatile:
// 1. Direct Groq API (jika GROQ_API_KEY diset via --dart-define atau Pengaturan AI di HP)
//    -> Langsung jalan di HP fisik via WiFi maupun 4G/5G tanpa perlu server lokal menyala!
// 2. Backend Proxy Next.js (`/api/ai/voice-report`) di domain produksi atau IP LAN laptop.
class AiReportDraftResult {
  final String rawTranscript;
  final String locationName;
  final String description;
  final String actionTaken;
  final int llmMs;
  final int wordCount;
  final int completenessScore;

  const AiReportDraftResult({
    required this.rawTranscript,
    required this.locationName,
    required this.description,
    required this.actionTaken,
    required this.llmMs,
    required this.wordCount,
    required this.completenessScore,
  });
}

class AiReportService {
  static const String _prefServerUrlKey = 'ai_server_base_url';
  static const String _prefGroqApiKey = 'ai_groq_api_key';

  static const String _envBaseUrl = String.fromEnvironment(
    'AI_API_BASE_URL',
    defaultValue: 'https://satpolpp.darmayutech.my.id',
  );

  static const String _envGroqKey = String.fromEnvironment(
    'GROQ_API_KEY',
    defaultValue: '',
  );

  static Future<String> getSavedServerUrl() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(_prefServerUrlKey) ?? _envBaseUrl;
  }

  static Future<String> getSavedGroqKey() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(_prefGroqApiKey) ?? _envGroqKey;
  }

  static Future<void> saveSettings({
    required String serverUrl,
    required String groqApiKey,
  }) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_prefServerUrlKey, serverUrl.trim());
    await prefs.setString(_prefGroqApiKey, groqApiKey.trim());
  }

  /// Susun draf laporan terstruktur dari transkrip suara menggunakan Groq LLM
  static Future<AiReportDraftResult> generateStructuredDraft({
    required String transcript,
  }) async {
    final groqKey = (await getSavedGroqKey()).trim();
    if (groqKey.isNotEmpty) {
      return _callGroqDirectly(transcript: transcript, apiKey: groqKey);
    }

    final baseUrl = (await getSavedServerUrl())
        .trim()
        .replaceAll(RegExp(r'/$'), '');
    return _callBackendProxy(transcript: transcript, baseUrl: baseUrl);
  }

  static Future<AiReportDraftResult> _callGroqDirectly({
    required String transcript,
    required String apiKey,
  }) async {
    final sw = Stopwatch()..start();
    final uri = Uri.parse('https://api.groq.com/openai/v1/chat/completions');
    final client = HttpClient()..connectionTimeout = const Duration(seconds: 20);

    const systemPrompt = '''
Anda adalah asisten pelaporan resmi Satuan Polisi Pamong Praja (Satpol PP) Kabupaten Indramayu.
Ubah transkrip laporan suara petugas lapangan menjadi draf laporan dinas terstruktur, baku, ringkas, dan faktual dalam format JSON.

ATURAN OUTPUT JSON (WAJIB tepat 3 kunci ini):
{
  "location_name": "nama lokasi / jalan / titik lokasi (tilok) yang disebutkan petugas. Jika tidak disebut, isi string kosong",
  "description": "uraian kronologi kejadian/temuan lapangan dalam bahasa Indonesia dinas yang rapi",
  "action_taken": "tindakan penanganan yang dilakukan petugas di lapangan. Jika tidak disebut eksplisit, simpulkan tindakan persuasif/pemantauan standar yang relevan atau kosongkan"
}

Jangan mengarang fakta yang tidak ada di transkrip. Kembalikan HANYA objek JSON valid.''';

    try {
      final request = await client.postUrl(uri);
      request.headers.set(HttpHeaders.authorizationHeader, 'Bearer $apiKey');
      request.headers.set(
        HttpHeaders.contentTypeHeader,
        'application/json; charset=utf-8',
      );
      request.add(
        utf8.encode(
          jsonEncode({
            'model': 'llama-3.3-70b-versatile',
            'temperature': 0.2,
            'response_format': {'type': 'json_object'},
            'messages': [
              {'role': 'system', 'content': systemPrompt},
              {'role': 'user', 'content': 'Transkrip suara petugas:\n"$transcript"'},
            ],
          }),
        ),
      );

      final response = await request.close().timeout(const Duration(seconds: 25));
      final body = await response.transform(utf8.decoder).join();
      sw.stop();

      if (response.statusCode != 200) {
        throw Exception('Groq API error (${response.statusCode}): $body');
      }

      final jsonRes = jsonDecode(body) as Map<String, dynamic>;
      final choices = jsonRes['choices'] as List<dynamic>? ?? [];
      String content = '{}';
      if (choices.isNotEmpty) {
        final firstChoice = choices.first as Map<String, dynamic>?;
        final message = firstChoice?['message'] as Map<String, dynamic>?;
        content = (message?['content'] ?? '{}').toString();
      }

      final parsed = jsonDecode(content) as Map<String, dynamic>;
      final loc = (parsed['location_name'] ?? '').toString().trim();
      final desc = (parsed['description'] ?? transcript).toString().trim();
      final action = (parsed['action_taken'] ?? '').toString().trim();

      final filled = [loc, desc, action].where((v) => v.isNotEmpty).length;
      final completeness = ((filled / 3) * 100).round();
      final words = transcript.trim().split(RegExp(r'\s+')).where((w) => w.isNotEmpty).length;

      return AiReportDraftResult(
        rawTranscript: transcript,
        locationName: loc,
        description: desc,
        actionTaken: action,
        llmMs: sw.elapsedMilliseconds,
        wordCount: words,
        completenessScore: completeness,
      );
    } finally {
      client.close(force: true);
    }
  }

  static Future<AiReportDraftResult> _callBackendProxy({
    required String transcript,
    required String baseUrl,
  }) async {
    var uri = Uri.parse('$baseUrl/api/ai/voice-report');
    final client = HttpClient()..connectionTimeout = const Duration(seconds: 15);

    try {
      HttpClientResponse response;
      String body;

      // Ikuti redirect 307/308 (misal HTTP -> HTTPS) maksimal 2 kali
      int redirects = 0;
      while (true) {
        final request = await client.postUrl(uri);
        request.followRedirects = false;
        request.headers.set(
          HttpHeaders.contentTypeHeader,
          'application/json; charset=utf-8',
        );
        request.add(utf8.encode(jsonEncode({'transcript': transcript})));

        response = await request.close().timeout(const Duration(seconds: 20));
        body = await response.transform(utf8.decoder).join();

        if ((response.statusCode == 307 || response.statusCode == 308) &&
            redirects < 2) {
          final loc = response.headers.value(HttpHeaders.locationHeader);
          if (loc != null && loc.isNotEmpty) {
            final nextUri = uri.resolve(loc);
            if (nextUri.path.contains('/login')) {
              throw Exception(
                'Server AI ($baseUrl) mengalihkan ke /login (HTTP ${response.statusCode}). Deploy ulang Web Admin terbaru atau klik ikon ⚙️ untuk mengisi Groq API Key langsung.',
              );
            }
            uri = nextUri;
            redirects++;
            continue;
          }
        }
        break;
      }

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

      final loc = (draft['location_name'] ?? '').toString().trim();
      final desc = (draft['description'] ?? transcript).toString().trim();
      final action = (draft['action_taken'] ?? '').toString().trim();
      final filled = [loc, desc, action].where((v) => v.isNotEmpty).length;

      return AiReportDraftResult(
        rawTranscript: (data['raw_transcript'] ?? transcript).toString(),
        locationName: loc,
        description: desc,
        actionTaken: action,
        llmMs: (metrics['llm_ms'] as num?)?.toInt() ?? 0,
        wordCount: (metrics['word_count'] as num?)?.toInt() ?? 0,
        completenessScore: ((filled / 3) * 100).round(),
      );
    } on SocketException catch (_) {
      throw Exception(
        'Tidak dapat terhubung ke $baseUrl. Klik ikon ⚙️ di kanan atas kartu AI untuk mengisi Groq API Key langsung atau IP server lokal.',
      );
    } finally {
      client.close(force: true);
    }
  }
}
