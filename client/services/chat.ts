// Mengirim pesan chat ke server (POST /api/chat). Server yang memanggil OpenRouter,
// jadi API key AI tidak pernah ada di aplikasi.
import Constants from 'expo-constants';
import { ChatMessage } from '@/types/chat';
import { getAuthToken } from '@/services/session';

const CHAT_TIMEOUT_MS = 60_000;
const MAX_HISTORY = 10;
const ERROR_TEXT = 'Terjadi kesalahan pada sistem, coba lagi nanti.';
const OFFLINE_TEXT = 'Gagal terhubung ke server. Pastikan backend aktif.';

// Ambil IP komputer dari Metro bundler saat berjalan via Expo Go / device fisik
function getChatUrl() {
  const debuggerHost = Constants.expoConfig?.hostUri;
  const hostIp = debuggerHost ? debuggerHost.split(':')[0] : '192.168.100.13';
  return `http://${hostIp}:5000/api/chat`;
}

const createId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const assistantMessage = (text: string): ChatMessage => ({
  id: createId(),
  role: 'assistant',
  text,
  createdAt: new Date(),
});

// `history` = pesan sebelumnya di percakapan ini, agar AI paham konteks obrolan
export async function sendChatMessage(text: string, history: ChatMessage[] = []): Promise<ChatMessage> {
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
        history: history.slice(-MAX_HISTORY).map(({ role, text }) => ({ role, text })),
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
