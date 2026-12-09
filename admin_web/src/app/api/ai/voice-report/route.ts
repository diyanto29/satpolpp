import { NextRequest, NextResponse } from "next/server";

// ============================================================================
// [SKRIPSI - BAB 3 & 4] AI PELAPORAN SUARA OTOMATIS (GROQ WHISPER STT + LLAMA LLM)
// ============================================================================
// Mendukung 2 mode:
// 1. multipart/form-data (field "audio"): Speech-to-Text via Groq whisper-large-v3-turbo
//    dilanjutkan penyusunan draf laporan terstruktur via llama-3.3-70b-versatile.
// 2. application/json ({ transcript: string }): Penyusunan draf laporan terstruktur
//    langsung dari teks transkrip STT perangkat via llama-3.3-70b-versatile.
// Mengembalikan draf JSON + metrik pengujian (waktu proses STT/LLM, jumlah kata, kelengkapan).

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

const VALID_CATEGORIES = [
  "penertiban_pkl",
  "patroli_rutin",
  "trantibum",
  "miras_asusila",
  "pengamanan_giat",
] as const;

interface StructuredReportDraft {
  category: string;
  location_name: string;
  description: string;
  action_taken: string;
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "GROQ_API_KEY belum dikonfigurasi pada server." },
      { status: 500, headers: CORS_HEADERS }
    );
  }

  const totalStart = Date.now();
  let sttMs = 0;
  let rawTranscript = "";
  let sttEngine = "device_stt";

  try {
    const contentType = req.headers.get("content-type") || "";

    // Mode A: Upload Audio -> Groq Whisper STT
    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const audioFile = formData.get("audio");

      if (!audioFile || !(audioFile instanceof Blob)) {
        return NextResponse.json(
          { error: "File audio tidak ditemukan pada field 'audio'." },
          { status: 400, headers: CORS_HEADERS }
        );
      }

      const sttStart = Date.now();
      const groqForm = new FormData();
      groqForm.append("file", audioFile, "patrol_report.m4a");
      groqForm.append("model", "whisper-large-v3-turbo");
      groqForm.append("language", "id");
      groqForm.append("response_format", "json");

      const sttRes = await fetch(
        "https://api.groq.com/openai/v1/audio/transcriptions",
        {
          method: "POST",
          headers: { Authorization: `Bearer ${apiKey}` },
          body: groqForm,
        }
      );

      if (!sttRes.ok) {
        const errText = await sttRes.text();
        return NextResponse.json(
          { error: `Gagal memproses Speech-to-Text Groq: ${errText}` },
          { status: 502, headers: CORS_HEADERS }
        );
      }

      const sttJson = (await sttRes.json()) as { text?: string };
      rawTranscript = (sttJson.text || "").trim();
      sttMs = Date.now() - sttStart;
      sttEngine = "groq_whisper_large_v3_turbo";
    } else {
      // Mode B: JSON berisi transkrip dari STT perangkat Android
      const body = (await req.json()) as { transcript?: string };
      rawTranscript = (body.transcript || "").trim();
    }

    if (!rawTranscript) {
      return NextResponse.json(
        { error: "Teks transkrip suara kosong. Silakan rekam ulang lebih jelas." },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    // Tahap 2: Susun Draf Laporan Terstruktur dengan Groq LLM
    const llmStart = Date.now();
    const llmModel = process.env.GROQ_LLM_MODEL || "openai/gpt-oss-20b";
    const systemPrompt = `Anda adalah asisten pelaporan resmi Satuan Polisi Pamong Praja (Satpol PP) Kabupaten Indramayu.
Tugas Anda: mengubah transkrip laporan suara petugas lapangan menjadi draf laporan dinas yang terstruktur, baku, ringkas, dan faktual dalam format JSON.

ATURAN OUTPUT JSON (WAJIB tepat 4 kunci ini):
{
  "category": salah satu dari ["penertiban_pkl", "patroli_rutin", "trantibum", "miras_asusila", "pengamanan_giat"],
  "location_name": "nama lokasi / jalan / titik lokasi (tilok) yang disebutkan petugas. Jika tidak disebut, isi string kosong",
  "description": "uraian kronologi kejadian/temuan lapangan dalam bahasa Indonesia dinas yang rapi",
  "action_taken": "tindakan penanganan yang dilakukan petugas di lapangan. Jika tidak disebut secara eksplisit, simpulkan tindakan persuasif/pemantauan standar yang relevan atau kosongkan jika tidak ada"
}

Jangan mengarang fakta atau nama orang yang tidak disebutkan dalam transkrip. Kembalikan HANYA objek JSON valid.`;

    const llmRes = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: llmModel,
          temperature: 0.2,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: systemPrompt },
            {
              role: "user",
              content: `Transkrip suara petugas:\n"${rawTranscript}"`,
            },
          ],
        }),
      }
    );

    if (!llmRes.ok) {
      const errText = await llmRes.text();
      return NextResponse.json(
        { error: `Gagal menyusun draf dengan Groq LLM: ${errText}` },
        { status: 502, headers: CORS_HEADERS }
      );
    }

    const llmJson = (await llmRes.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const rawContent = llmJson.choices?.[0]?.message?.content || "{}";
    const parsed = JSON.parse(rawContent) as Partial<StructuredReportDraft>;
    const llmMs = Date.now() - llmStart;

    const category = VALID_CATEGORIES.includes(
      parsed.category as (typeof VALID_CATEGORIES)[number]
    )
      ? (parsed.category as string)
      : "patroli_rutin";

    const draft: StructuredReportDraft = {
      category,
      location_name: (parsed.location_name || "").trim(),
      description: (parsed.description || rawTranscript).trim(),
      action_taken: (parsed.action_taken || "").trim(),
    };

    // Hitung kelengkapan isi laporan (4 field inti) untuk data pengujian Bab 4
    const filledFields = [
      draft.category,
      draft.location_name,
      draft.description,
      draft.action_taken,
    ].filter((v) => v.length > 0).length;
    const completenessScore = Math.round((filledFields / 4) * 100);
    const wordCount = rawTranscript.split(/\s+/).filter(Boolean).length;

    return NextResponse.json(
      {
        raw_transcript: rawTranscript,
        draft,
        metrics: {
          stt_engine: sttEngine,
          llm_model: llmModel,
          stt_ms: sttMs,
          llm_ms: llmMs,
          total_ai_ms: Date.now() - totalStart,
          word_count: wordCount,
          completeness_score: completenessScore,
        },
      },
      { status: 200, headers: CORS_HEADERS }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Terjadi kesalahan server AI";
    return NextResponse.json(
      { error: message },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
