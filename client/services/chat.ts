// Mengirim pesan chat ke server (POST /api/chat). Server yang memanggil OpenRouter,
// jadi API key AI tidak pernah ada di aplikasi.
import { ChatMessage } from '@/types/chat';
import { getAuthToken } from '@/services/session';
import { getApiBaseUrl } from '@/services/api';
import { toDateKey } from '@/utils/date';

// Harus lebih besar dari batas waktu OpenRouter di server (TIMEOUT_PERCOBAAN_MS di server/services/openrouter.ts)
const CHAT_TIMEOUT_MS = 90_000;
const MAX_HISTORY = 10;
const ERROR_TEXT = 'Terjadi kesalahan pada sistem, coba lagi nanti.';
const OFFLINE_TEXT = 'Gagal terhubung ke server. Pastikan backend aktif.';

const getChatUrl = () => `${getApiBaseUrl()}/api/chat`;

const createId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const assistantMessage = (text: string): ChatMessage => ({
  id: createId(),
  role: 'assistant',
  text,
  createdAt: new Date(),
});

// 'recipe' = pesan dikirim dari tombol "Recipe" di kartu menu: AI membalas dengan resep, tanpa kartu baru
export type ChatMode = 'recipe';

// `history` = pesan sebelumnya di percakapan ini, agar AI paham konteks obrolan
export async function sendChatMessage(
  text: string,
  history: ChatMessage[] = [],
  mode?: ChatMode,
): Promise<ChatMessage> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), CHAT_TIMEOUT_MS);
  const token = getAuthToken();

  try {
    const response = await fetch(getChatUrl(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // Server memuat preferensi, kebutuhan nutrisi & bahan makanan pengguna dari token ini
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        message: text,
        date: toDateKey(new Date()), // agar AI tahu makanan yang sudah dicatat hari ini
        history: history.slice(-MAX_HISTORY).map(({ role, text }) => ({ role, text })),
        ...(mode ? { mode } : {}),
      }),
      signal: controller.signal,
    });
    const result = await response.json().catch(() => null);

    if (!response.ok || typeof result?.reply?.text !== 'string') {
      return assistantMessage(result?.message || ERROR_TEXT);
    }

    const { text: replyText, recipe } = result.reply;
    return {
      ...assistantMessage(replyText),
      recipe: recipe ? { ...recipe, id: createId() } : undefined,
    };
  } catch (error) {
    console.error('[chat]', error);
    return assistantMessage(controller.signal.aborted ? ERROR_TEXT : OFFLINE_TEXT);
  } finally {
    clearTimeout(timeout);
  }
}

export function createUserMessage(text: string): ChatMessage {
  return { id: createId(), role: 'user', text, createdAt: new Date() };
}
