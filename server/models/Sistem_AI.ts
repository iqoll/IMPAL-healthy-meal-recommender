//Muhammad Fathan Yusrizal 1304221036
// Interface tambahan sebagai representasi tipe data MenuMakanan

import { Menu_Makanan } from "./Menu_Makanan";
import { PesanAI, mintaJawabanJSON, modelYangDipakai, OpenRouterError } from "../services/openrouter";

// Bentuk rekomendasi resep yang dikirim ke aplikasi (sama dengan RecipeRecommendation di client)
export interface RekomendasiResep {
  title: string;
  calories: number;
  protein: number;
  fats: number;
  timeMinutes: number;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  proteinTarget: number;
}

export interface JawabanAI {
  text: string;
  recipe: RekomendasiResep | null;
}

export interface PesanRiwayat {
  role: 'user' | 'assistant';
  text: string;
}

const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack'] as const;

const SYSTEM_PROMPT = `Kamu adalah MASEH AI, asisten gizi di aplikasi rekomendasi makanan sehat MASEH.

Aturan:
- Jawab dalam bahasa yang dipakai pengguna (Indonesia atau Inggris).
- Jawaban singkat dan jelas, maksimal sekitar 120 kata. Format yang boleh dipakai hanya **teks tebal** dan daftar dengan baris baru diawali "- ". Jangan pakai judul, tabel, atau format markdown lain.
- Jika pengguna meminta rekomendasi menu, makanan, atau resep, isi "recipe" dengan SATU menu yang paling cocok. Nilai gizi per porsi, berupa perkiraan yang realistis. "proteinTarget" adalah perkiraan target protein (gram) untuk waktu makan tersebut bagi orang dewasa pada umumnya. Di "text", jelaskan singkat kenapa menu itu cocok dan bahan utamanya.
- Jika bukan permintaan menu, isi "recipe" dengan null.
- Data profil, alergi, dan pantangan pengguna belum tersedia. Jika relevan, tanyakan alergi atau pantangannya.
- Hanya bahas makanan, gizi, dan pola makan sehat. Tolak topik lain dengan sopan.
- Kamu bukan pengganti dokter atau ahli gizi. Untuk kondisi medis, kehamilan, atau alergi berat, sarankan berkonsultasi dengan tenaga kesehatan.`;

// JSON Schema jawaban yang diminta dari model (structured output)
const SKEMA_JAWABAN = {
  type: 'object',
  additionalProperties: false,
  required: ['text', 'recipe'],
  properties: {
    text: { type: 'string', description: 'Balasan untuk ditampilkan di chat' },
    recipe: {
      anyOf: [
        {
          type: 'object',
          additionalProperties: false,
          required: ['title', 'calories', 'protein', 'fats', 'timeMinutes', 'mealType', 'proteinTarget'],
          properties: {
            title: { type: 'string', description: 'Nama menu' },
            calories: { type: 'number', description: 'Kalori per porsi (kkal)' },
            protein: { type: 'number', description: 'Protein per porsi (gram)' },
            fats: { type: 'number', description: 'Lemak per porsi (gram)' },
            timeMinutes: { type: 'integer', description: 'Lama memasak (menit)' },
            mealType: { type: 'string', enum: [...MEAL_TYPES] },
            proteinTarget: { type: 'number', description: 'Target protein untuk waktu makan ini (gram)' },
          },
        },
        { type: 'null' },
      ],
    },
  },
};

export class Sistem_AI {
  // Atribut berdasarkan class diagram
  public modelAI: string;
  public chatHistory: PesanRiwayat[];
  public contextMemory: Map<string, any>;

  constructor(modelAI: string = modelYangDipakai()) {
    this.modelAI = modelAI;
    this.chatHistory = [];
    this.contextMemory = new Map<string, any>();
  }

  // Metode-metode berdasarkan class diagram
  // Mengirim pertanyaan pengguna (beserta riwayat percakapan) ke model AI lewat OpenRouter
  public async processQuery(query: string, riwayat: PesanRiwayat[] = []): Promise<JawabanAI> {
    this.chatHistory = [...riwayat, { role: 'user', text: query }];

    const messages: PesanAI[] = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...this.chatHistory.map((p) => ({ role: p.role, content: p.text })),
    ];

    const isi = await mintaJawabanJSON(messages, SKEMA_JAWABAN);
    const jawaban = Sistem_AI.bacaJawaban(isi);

    this.chatHistory.push({ role: 'assistant', text: jawaban.text });
    return jawaban;
  }

  public rekomenMenu(query: string): Menu_Makanan[] {
    // Logika untuk merekomendasikan daftar menu berdasarkan query
    return [];
  }

public generateMenu(): Menu_Makanan {
    return new Menu_Makanan(
      'MENU-001',
      'Tumis Dada Ayam Brokoli',
      450,
      42,
      12,
      40,
      'Makan Siang',
      '12:30',
      ['Tinggi Protein', ' Sehat'],
      []
    );
  }

  public searchMenu(): Menu_Makanan {
    return this.generateMenu();
  }

  public loadKonteksData(userId: string): void {
    // TODO (Tahap 2): ambil Profil, Preferensi, dan Bahan_Makanan pengguna (DPPL 3.4.2)
    // lalu simpan ke contextMemory dan sertakan di SYSTEM_PROMPT
    console.log(`Memuat data konteks untuk pengguna dengan ID: ${userId}`);
  }

  public clearChatHistory(): void {
    // Logika untuk menghapus riwayat percakapan
    this.chatHistory = [];
  }

  // Ubah teks JSON dari model menjadi JawabanAI yang aman dipakai aplikasi
  private static bacaJawaban(isi: string): JawabanAI {
    // Sebagian model membungkus JSON dengan ```json ... ```
    const bersih = isi.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');

    let data: any;
    try {
      data = JSON.parse(bersih);
    } catch {
      // JSON yang rusak jangan ditampilkan mentah ke pengguna
      if (bersih.startsWith('{')) {
        throw new OpenRouterError('Jawaban AI bukan JSON yang valid', 'layanan');
      }
      // Model tidak mengikuti format JSON: tampilkan saja sebagai teks biasa
      return { text: isi.trim(), recipe: null };
    }

    if (typeof data?.text !== 'string' || !data.text.trim()) {
      throw new OpenRouterError('Jawaban AI tidak berisi teks', 'layanan');
    }
    return { text: data.text.trim(), recipe: Sistem_AI.validasiResep(data.recipe) };
  }

  // Resep yang tidak lengkap atau angkanya tidak masuk akal dibuang, supaya kartu resep tidak rusak
  private static validasiResep(r: any): RekomendasiResep | null {
    if (!r || typeof r !== 'object') return null;
    const angka = (v: unknown, min: number, max: number) =>
      typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max;

    const valid =
      typeof r.title === 'string' && r.title.trim().length > 0 && r.title.length <= 120 &&
      angka(r.calories, 0, 5000) &&
      angka(r.protein, 0, 500) &&
      angka(r.fats, 0, 500) &&
      angka(r.timeMinutes, 1, 600) &&
      angka(r.proteinTarget, 1, 500) &&
      MEAL_TYPES.includes(r.mealType);
    if (!valid) return null;

    return {
      title: r.title.trim(),
      calories: Math.round(r.calories),
      protein: Math.round(r.protein),
      fats: Math.round(r.fats),
      timeMinutes: Math.round(r.timeMinutes),
      mealType: r.mealType,
      proteinTarget: Math.round(r.proteinTarget),
    };
  }
}
