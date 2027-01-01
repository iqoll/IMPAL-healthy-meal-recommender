// server/services/openrouter.ts
// Klien HTTP untuk OpenRouter (https://openrouter.ai/docs). API key hanya disimpan di server (.env),
// tidak pernah dikirim ke aplikasi mobile.

export interface PesanAI {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

// jawaban_rusak = model menjawab, tetapi jawabannya terpotong, kosong, atau bukan JSON yang valid
export type JenisErrorAI = 'belum_dikonfigurasi' | 'kuota' | 'kredensial' | 'timeout' | 'jawaban_rusak' | 'layanan';

export class OpenRouterError extends Error {
  constructor(
    message: string,
    public readonly jenis: JenisErrorAI,
    public readonly model?: string, // model yang menjawab, jika diketahui
  ) {
    super(message);
    this.name = 'OpenRouterError';
  }
}

// Model gratis yang mendukung structured output, urut dari yang diutamakan (dicek 1 Jan 2027).
// Jika model pertama gagal atau sudah tidak gratis, OpenRouter otomatis memakai model berikutnya.
// Bisa diganti lewat OPENROUTER_MODEL di .env (pisahkan dengan koma untuk beberapa model cadangan).
const DEFAULT_MODELS =
  'prime-intellect/intellect-4:free,nvidia/nemotron-3.5-super-vl:free,particle-ai/particle-1:free';

// Token "berpikir" model ikut dihitung di max_tokens, jadi jatahnya dibuat jauh lebih besar dari
// panjang jawabannya. Model cadangan pernah memakai 3.627 token untuk satu jawaban (bug no. 11 dan 13
// di docs/log-uji.md), sehingga batas lama (4000) kadang membuat jawaban terpotong.
const MAX_TOKENS = 10_000;

// Batas waktu percobaan pertama dan kedua. Jumlahnya harus lebih kecil dari batas waktu di aplikasi
// (CHAT_TIMEOUT_MS di client/services/chat.ts).
const TIMEOUT_PERCOBAAN_MS = [45_000, 35_000];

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
 * `baca` mengubah teks jawaban menjadi data, dan melempar OpenRouterError 'jawaban_rusak' jika isinya tidak valid.
 * Jawaban yang rusak (mis. terpotong) atau terlalu lama diminta ulang satu kali dengan mendahulukan model lain.
 */
export async function mintaJawabanJSON<T>(
  messages: PesanAI[],
  schema: Record<string, unknown>,
  baca: (isi: string) => T,
): Promise<T> {
  let { models } = bacaKonfigurasi();

  for (let percobaan = 0; ; percobaan++) {
    try {
      return await kirimPermintaan(models, messages, schema, baca, TIMEOUT_PERCOBAAN_MS[percobaan]);
    } catch (err) {
      const bisaDiulang =
        err instanceof OpenRouterError && (err.jenis === 'jawaban_rusak' || err.jenis === 'timeout');
      if (!bisaDiulang || percobaan === TIMEOUT_PERCOBAAN_MS.length - 1) throw err;

      console.warn(`[openrouter] ${err.message} (model: ${err.model ?? 'tidak diketahui'}), mencoba sekali lagi`);
      // Model yang baru saja gagal dipindah ke urutan terakhir
      const gagal = err.model && models.includes(err.model) ? err.model : models[0];
      models = [...models.filter((m) => m !== gagal), gagal];
    }
  }
}

async function kirimPermintaan<T>(
  models: string[],
  messages: PesanAI[],
  schema: Record<string, unknown>,
  baca: (isi: string) => T,
  timeoutMs: number,
): Promise<T> {
  const { apiKey, baseUrl } = bacaKonfigurasi();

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
        max_tokens: MAX_TOKENS,
        reasoning: { effort: 'low', exclude: true },
        temperature: 0.7,
        response_format: {
          type: 'json_schema',
          json_schema: { name: 'jawaban_chat', strict: true, schema },
        },
        // Hanya pakai provider yang benar-benar mendukung response_format di atas
        provider: { require_parameters: true },
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (err: any) {
    if (err?.name === 'TimeoutError' || err?.name === 'AbortError') {
      throw new OpenRouterError(`Tidak ada jawaban dari OpenRouter dalam ${timeoutMs / 1000} detik`, 'timeout');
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
      throw new OpenRouterError(`Tidak ada jawaban dari OpenRouter dalam ${timeoutMs / 1000} detik`, 'timeout');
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

  const model = typeof data?.model === 'string' ? data.model : undefined;
  const choice = data?.choices?.[0];
  if (choice?.finish_reason === 'length') {
    throw new OpenRouterError('Jawaban AI terpotong karena melebihi max_tokens', 'jawaban_rusak', model);
  }

  const content = choice?.message?.content;
  if (typeof content !== 'string' || !content.trim()) {
    throw new OpenRouterError('OpenRouter mengembalikan jawaban kosong', 'jawaban_rusak', model);
  }

  try {
    return baca(content);
  } catch (err) {
    if (err instanceof OpenRouterError) throw new OpenRouterError(err.message, err.jenis, model);
    throw err;
  }
}
