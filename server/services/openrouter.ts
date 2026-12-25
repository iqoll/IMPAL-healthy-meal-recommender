// server/services/openrouter.ts
// Klien HTTP untuk OpenRouter (https://openrouter.ai/docs). API key hanya disimpan di server (.env),
// tidak pernah dikirim ke aplikasi mobile.

export interface PesanAI {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export type JenisErrorAI = 'belum_dikonfigurasi' | 'kuota' | 'kredensial' | 'timeout' | 'layanan';

export class OpenRouterError extends Error {
  constructor(message: string, public readonly jenis: JenisErrorAI) {
    super(message);
    this.name = 'OpenRouterError';
  }
}

// Model gratis yang mendukung structured output. Bisa diganti lewat OPENROUTER_MODEL di .env
// (pisahkan dengan koma untuk beberapa model cadangan).
const DEFAULT_MODELS = 'meta/muse-ember-1.1:free,nvidia/nemotron-3.5-super-vl:free';
// Model gratis sering butuh 20-45 detik (termasuk proses berpikir), jadi batasnya dibuat longgar.
// Batas waktu di aplikasi (CHAT_TIMEOUT_MS di client/services/chat.ts) harus lebih besar dari ini.
const TIMEOUT_MS = 75_000;

// Env dibaca saat dipanggil (bukan saat import), karena dotenv baru dijalankan di index.ts
function bacaKonfigurasi() {
  const apiKey = process.env.OPENROUTER_API_KEY?.trim();
  if (!apiKey) {
    throw new OpenRouterError('OPENROUTER_API_KEY belum diisi di server/.env', 'belum_dikonfigurasi');
  }
  const models = (process.env.OPENROUTER_MODEL?.trim() || DEFAULT_MODELS)
    .split(',')
    .map((m) => m.trim())
    .filter(Boolean);
  const baseUrl = (process.env.OPENROUTER_BASE_URL?.trim() || 'https://openrouter.ai/api/v1').replace(/\/+$/, '');
  return { apiKey, models, baseUrl };
}

export function modelYangDipakai(): string {
  return (process.env.OPENROUTER_MODEL?.trim() || DEFAULT_MODELS).split(',')[0].trim();
}

function jenisDariStatus(status: number): JenisErrorAI {
  if (status === 401) return 'kredensial';
  if (status === 402 || status === 429) return 'kuota';
  if (status === 408) return 'timeout';
  return 'layanan';
}

/**
 * Kirim percakapan ke OpenRouter dan minta jawaban berupa JSON sesuai `schema`.
 * Mengembalikan isi teks jawaban (string JSON) dari model.
 */
export async function mintaJawabanJSON(
  messages: PesanAI[],
  schema: Record<string, unknown>,
): Promise<string> {
  const { apiKey, models, baseUrl } = bacaKonfigurasi();

  let res: Response;
  try {
    res = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'X-OpenRouter-Title': 'MASEH Healthy Meal Recommender',
      },
      body: JSON.stringify({
        ...(models.length > 1 ? { models } : { model: models[0] }),
        messages,
        // Model gratis default adalah model "berpikir": token berpikir ikut dihitung di max_tokens,
        // jadi jatahnya dibuat longgar dan proses berpikirnya dibatasi agar jawaban tidak terpotong.
        max_tokens: 4000,
        reasoning: { effort: 'low', exclude: true },
        temperature: 0.7,
        response_format: {
          type: 'json_schema',
          json_schema: { name: 'jawaban_chat', strict: true, schema },
        },
        // Hanya pakai provider yang benar-benar mendukung response_format di atas
        provider: { require_parameters: true },
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (err: any) {
    if (err?.name === 'TimeoutError' || err?.name === 'AbortError') {
      throw new OpenRouterError(`Tidak ada jawaban dari OpenRouter dalam ${TIMEOUT_MS / 1000} detik`, 'timeout');
    }
    throw new OpenRouterError(`Gagal menghubungi OpenRouter: ${err?.message ?? err}`, 'layanan');
  }

  // Header bisa datang lebih dulu sementara isi jawaban masih ditunggu, jadi batas waktu
  // juga bisa habis di sini. Itu dilaporkan sebagai timeout, bukan "jawaban kosong".
  let data: any = null;
  try {
    data = await res.json();
  } catch (err: any) {
    if (err?.name === 'TimeoutError' || err?.name === 'AbortError') {
      throw new OpenRouterError(`Tidak ada jawaban dari OpenRouter dalam ${TIMEOUT_MS / 1000} detik`, 'timeout');
    }
  }

  // Error bisa datang dengan status HTTP gagal, atau tetap 200 dengan field `error`
  const error = data?.error ?? data?.choices?.[0]?.error;
  if (!res.ok || error) {
    const status = Number(error?.code) || res.status;
    throw new OpenRouterError(
      `OpenRouter ${status}: ${error?.message ?? res.statusText ?? 'error tanpa pesan'}`,
      jenisDariStatus(status),
    );
  }

  const choice = data?.choices?.[0];
  if (choice?.finish_reason === 'length') {
    throw new OpenRouterError('Jawaban AI terpotong karena melebihi max_tokens', 'layanan');
  }

  const content = choice?.message?.content;
  if (typeof content !== 'string' || !content.trim()) {
    throw new OpenRouterError('OpenRouter mengembalikan jawaban kosong', 'layanan');
  }
  return content;
}
