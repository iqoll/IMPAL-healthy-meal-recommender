//Muhammad Fathan Yusrizal 1304221036
// Interface tambahan sebagai representasi tipe data MenuMakanan

import { Menu_Makanan } from "./Menu_Makanan";
import { Preferensi } from "./Preferensi";
import { Kebutuhan_Nutrisi } from "./Kebutuhan_Nutrisi";
import { Bahan_Makanan } from "./Bahan_Makanan";
import { PesanAI, mintaJawabanJSON, modelYangDipakai, OpenRouterError } from "../services/openrouter";

// Bentuk rekomendasi resep yang dikirim ke aplikasi (sama dengan RecipeRecommendation di client)
export interface RekomendasiResep {
  title: string;
  calories: number;
  protein: number;
  carbs: number;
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

// Data pengguna yang dimuat oleh loadKonteksData() (Sequence Diagram #6)
export interface KonteksPengguna {
  preferensi: Preferensi | null;
  kebutuhanNutrisi: Kebutuhan_Nutrisi | null;
  bahanMakanan: Bahan_Makanan[];
}

const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack'] as const;
const KUNCI_KONTEKS = 'konteksPengguna';
const MAX_BAHAN_DI_PROMPT = 30;
const SATU_HARI_MS = 24 * 60 * 60 * 1000;

const SYSTEM_PROMPT = `Kamu adalah MASEH AI, asisten gizi di aplikasi rekomendasi makanan sehat MASEH.

Aturan:
- Jawab dalam bahasa yang dipakai pengguna (Indonesia atau Inggris).
- Jawaban singkat dan jelas, maksimal sekitar 120 kata. Format yang boleh dipakai hanya **teks tebal** dan daftar dengan baris baru diawali "- ". Jangan pakai judul, tabel, atau format markdown lain.
- Jika pengguna meminta rekomendasi menu, makanan, atau resep, isi "recipe" dengan SATU menu yang paling cocok. Nilai gizi per porsi, berupa perkiraan yang realistis. "proteinTarget" adalah perkiraan target protein (gram) untuk waktu makan tersebut bagi orang dewasa pada umumnya. Di "text", jelaskan singkat kenapa menu itu cocok dan bahan utamanya.
- Jika bukan permintaan menu, isi "recipe" dengan null.
- Hanya bahas makanan, gizi, dan pola makan sehat. Tolak topik lain dengan sopan.
- Kamu bukan pengganti dokter atau ahli gizi. Untuk kondisi medis, kehamilan, atau alergi berat, sarankan berkonsultasi dengan tenaga kesehatan.`;

// Aturan tambahan khusus saat pengguna menekan tombol "Recipe" di kartu menu.
// Dipisah dari SYSTEM_PROMPT supaya permintaan menu biasa tetap menghasilkan kartu resep.
const PROMPT_RESEP = `MODE RESEP: pengguna menekan tombol "Recipe" pada kartu menu yang sudah kamu rekomendasikan dan meminta resep menu tersebut. Untuk jawaban ini, aturan panjang dan format jawaban di atas diganti dengan:
- Tulis resep lengkap di "text": baris **Bahan:** lalu daftar bahan beserta takarannya (tiap baris diawali "- "), kemudian baris **Cara membuat:** lalu langkah bernomor (tiap baris diawali "1. ", "2. ", dan seterusnya).
- Maksimal sekitar 250 kata. Jangan pakai judul (#) atau tabel.
- Tetap patuhi alergi, pantangan, dan jenis diet pengguna.
- Isi "recipe" dengan null karena kartu menunya sudah ditampilkan.`;

export interface OpsiQuery {
  resep?: boolean; // true = permintaan resep dari tombol "Recipe" di kartu menu
}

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
          required: ['title', 'calories', 'protein', 'carbs', 'fats', 'timeMinutes', 'mealType', 'proteinTarget'],
          properties: {
            title: { type: 'string', description: 'Nama menu' },
            calories: { type: 'number', description: 'Kalori per porsi (kkal)' },
            protein: { type: 'number', description: 'Protein per porsi (gram)' },
            carbs: { type: 'number', description: 'Karbohidrat per porsi (gram)' },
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
  // Jika loadKonteksData() sudah dipanggil, data pengguna ikut dikirim ke model.
  public async processQuery(query: string, riwayat: PesanRiwayat[] = [], opsi: OpsiQuery = {}): Promise<JawabanAI> {
    this.chatHistory = [...riwayat, { role: 'user', text: query }];

    const konteks = this.contextMemory.get(KUNCI_KONTEKS) as KonteksPengguna | undefined;
    const promptSistem = [SYSTEM_PROMPT, Sistem_AI.buatPromptKonteks(konteks), ...(opsi.resep ? [PROMPT_RESEP] : [])];

    const messages: PesanAI[] = [
      { role: 'system', content: promptSistem.join('\n\n') },
      ...this.chatHistory.map((p) => ({ role: p.role, content: p.text })),
    ];

    const isi = await mintaJawabanJSON(messages, SKEMA_JAWABAN);
    const jawaban = Sistem_AI.bacaJawaban(isi);
    if (opsi.resep) jawaban.recipe = null; // Jawaban resep tidak memunculkan kartu menu baru

    // Target protein di kartu resep dihitung dari kebutuhan nutrisi pengguna, bukan tebakan model
    if (jawaban.recipe && konteks?.kebutuhanNutrisi) {
      jawaban.recipe.proteinTarget = Math.max(
        1,
        konteks.kebutuhanNutrisi.targetPerWaktuMakan(jawaban.recipe.mealType).protein,
      );
    }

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

  // Sequence Diagram #6: getPreferences() -> getNutrisiData() -> readAllBahanSorted()
  // Hasilnya disimpan di contextMemory lalu dipakai oleh processQuery().
  public async loadKonteksData(userId: number): Promise<KonteksPengguna> {
    const preferensi = (await Preferensi.getPreferences(userId))?.getPreferences() ?? null;
    // Target yang sama dengan Home & Meals: tersimpan (getNutrisiData), otomatis dari profil, atau bawaan
    // 2000 kcal. Sebelumnya hanya target tersimpan, sehingga pengguna tanpa target mendapat target
    // protein tebakan model di kartu menu (bug no. 8 di docs/log-uji.md).
    const kebutuhanNutrisi = (await Kebutuhan_Nutrisi.targetHarianNutrisi(userId)).nutrisi.getNutrisiData();
    const bahanMakanan = await Bahan_Makanan.readAllBahanSorted(userId);

    const konteks: KonteksPengguna = { preferensi, kebutuhanNutrisi, bahanMakanan };
    this.contextMemory.set(KUNCI_KONTEKS, konteks);
    return konteks;
  }

  public clearChatHistory(): void {
    // Logika untuk menghapus riwayat percakapan
    this.chatHistory = [];
  }

  // Susun data pengguna menjadi teks untuk system prompt
  private static buatPromptKonteks(konteks?: KonteksPengguna): string {
    const adaData =
      !!konteks && (!!konteks.preferensi || !!konteks.kebutuhanNutrisi || konteks.bahanMakanan.length > 0);
    if (!adaData) {
      return 'Data profil, alergi, dan pantangan pengguna belum tersedia. Jika relevan, tanyakan alergi atau pantangannya.';
    }

    const { preferensi, kebutuhanNutrisi, bahanMakanan } = konteks!;
    const daftar = (list: string[] | undefined) => (list && list.length > 0 ? list.join(', ') : 'tidak ada');
    const baris: string[] = ['DATA PENGGUNA (dari database aplikasi, gunakan untuk rekomendasi):'];

    if (preferensi) {
      baris.push(
        `- Alergi: ${daftar(preferensi.allergies)}`,
        `- Jenis diet: ${daftar(preferensi.dietRestrictions)}`,
        `- Masakan favorit: ${daftar(preferensi.foodPreferences)}`,
        `- Bahan yang tidak disukai: ${daftar(preferensi.dislikedIngredients)}`,
      );
    } else {
      baris.push('- Preferensi makanan (alergi/diet) belum diisi pengguna.');
    }

    if (kebutuhanNutrisi) {
      const k = kebutuhanNutrisi;
      const porsi = MEAL_TYPES.map((w) => {
        const t = k.targetPerWaktuMakan(w);
        return `${w} ±${t.kalori} kkal / ${t.protein} g protein`;
      }).join('; ');
      baris.push(
        `- Kebutuhan harian: ${k.targetKalori} kkal, protein ${k.targetProtein} g, karbohidrat ${k.targetKarbohidrat} g, lemak ${k.targetLemak} g`,
        `- Target per waktu makan: ${porsi}`,
      );
    } else {
      baris.push('- Kebutuhan nutrisi harian belum dihitung.');
    }

    const hariIni = new Date();
    hariIni.setHours(0, 0, 0, 0);
    const layak: string[] = [];
    const kedaluwarsa: string[] = [];
    for (const b of bahanMakanan.slice(0, MAX_BAHAN_DI_PROMPT)) {
      const jumlah = `${b.jumlahBahan}${b.satuan ? ' ' + b.satuan : ''}`;
      if (!b.tglKadaluarsa) {
        layak.push(`${b.namaBahan} (${jumlah})`);
        continue;
      }
      const sisaHari = Math.round((b.tglKadaluarsa.getTime() - hariIni.getTime()) / SATU_HARI_MS);
      if (sisaHari < 0) kedaluwarsa.push(b.namaBahan);
      else layak.push(`${b.namaBahan} (${jumlah}, kedaluwarsa ${sisaHari === 0 ? 'hari ini' : `${sisaHari} hari lagi`})`);
    }
    baris.push(
      layak.length > 0
        ? `- Bahan yang tersedia di rumah (urut dari yang paling cepat kedaluwarsa): ${layak.join('; ')}`
        : '- Pengguna belum mencatat bahan makanan di rumah.',
    );
    if (kedaluwarsa.length > 0) {
      baris.push(`- Bahan yang SUDAH kedaluwarsa (jangan dipakai): ${kedaluwarsa.join(', ')}`);
    }

    baris.push(
      '',
      'Aturan rekomendasi berdasarkan data di atas:',
      '- WAJIB: menu tidak boleh mengandung bahan alergi pengguna maupun turunannya (mis. alergi udang -> tanpa ebi/terasi udang; alergi kacang tanah -> tanpa bumbu kacang/selai kacang).',
      '- Hindari bahan yang tidak disukai dan ikuti jenis diet pengguna.',
      '- Jika cocok dengan permintaan, utamakan gaya masakan favorit pengguna.',
      '- Utamakan bahan yang tersedia di rumah, terutama yang paling cepat kedaluwarsa. Sebutkan bahan rumah yang dipakai di "text".',
      '- Sesuaikan kalori dan protein menu dengan target waktu makan yang diminta (jika tidak disebut, pilih yang paling sesuai).',
      // Hanya jika pengguna sudah mengisi Food Preferences (daftar alergi kosong = tidak punya alergi)
      preferensi
        ? '- Jangan menanyakan alergi atau pantangan lagi karena datanya sudah tersedia.'
        : '- Alergi pengguna belum diketahui: jika relevan, tanyakan alergi atau pantangannya, atau sarankan mengisi Food Preferences di Profile.',
    );
    return baris.join('\n');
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
      angka(r.carbs, 0, 1000) &&
      angka(r.fats, 0, 500) &&
      angka(r.timeMinutes, 1, 600) &&
      angka(r.proteinTarget, 1, 500) &&
      MEAL_TYPES.includes(r.mealType);
    if (!valid) return null;

    return {
      title: r.title.trim(),
      calories: Math.round(r.calories),
      protein: Math.round(r.protein),
      carbs: Math.round(r.carbs),
      fats: Math.round(r.fats),
      timeMinutes: Math.round(r.timeMinutes),
      mealType: r.mealType,
      proteinTarget: Math.round(r.proteinTarget),
    };
  }
}
