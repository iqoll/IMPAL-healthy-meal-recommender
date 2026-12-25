import { useEffect, useRef, useState } from 'react';
import { View, FlatList, StyleSheet, KeyboardAvoidingView } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/styles/global';
import { ChatMessage, RecipeRecommendation } from '@/types/chat';
import { ChatMode, createUserMessage, sendChatMessage } from '@/services/chat';
import { useMeals } from '@/contexts/MealsContext';
import { deleteMealEntry, logMeal } from '@/services/meals';
import { startOfDay } from '@/utils/date';
import { showError } from '@/utils/confirm';
import { useKeyboardVisible } from '@/hooks/useKeyboardVisible';
import ChatHeader from '@/components/chat/ChatHeader';
import ChatInput from '@/components/chat/ChatInput';
import DateSeparator from '@/components/chat/DateSeparator';
import MessageBubble from '@/components/chat/MessageBubble';
import SuccessPopup from '@/shared/SuccessPopup';

const TYPING_MESSAGE: ChatMessage = {
  id: 'typing',
  role: 'assistant',
  text: 'Typing...',
  createdAt: new Date(),
};

// Jeda antara kolom pesan terisi otomatis dan pesan terkirim, supaya pengguna sempat melihat isinya
const AUTO_SEND_DELAY_MS = 600;

// Pesan yang otomatis dikirim saat tombol "Recipe" di kartu menu ditekan
const recipePrompt = (recipe: RecipeRecommendation) =>
  `Berikan resep untuk membuat "${recipe.title}" (1 porsi): bahan-bahan beserta takarannya dan langkah-langkah memasaknya.`;

const isDifferentDay = (a: Date, b: Date) => a.toDateString() !== b.toDateString();

export default function ChatScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const listRef = useRef<FlatList<ChatMessage>>(null);
  const keyboardVisible = useKeyboardVisible();
  const { isRecipeAdded, linkRecipe, unlinkMeal, setSelectedDate } = useMeals();

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [draft, setDraft] = useState(''); // Isi kolom pesan
  const [autoSending, setAutoSending] = useState(false); // Kolom terisi dari tombol "Recipe", menunggu terkirim
  const autoSendTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [addingRecipeId, setAddingRecipeId] = useState<string | null>(null);

  // Kartu sukses setelah menu AI ditambahkan ke Daily Meals (mealId dipakai tombol Cancel)
  const [addedPopup, setAddedPopup] = useState<{ visible: boolean; mealId: string | null }>({
    visible: false,
    mealId: null,
  });
  const [undoing, setUndoing] = useState(false);

  useEffect(() => {
    return () => {
      if (autoSendTimer.current) clearTimeout(autoSendTimer.current);
    };
  }, []);

  const handleBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  const handleSend = async (text: string, mode?: ChatMode) => {
    // Pesan sebelumnya dikirim sebagai riwayat agar AI paham konteks obrolan
    const history = messages;

    setMessages((prev) => [...prev, createUserMessage(text)]);
    setIsTyping(true);

    try {
      const reply = await sendChatMessage(text, history, mode);
      setMessages((prev) => [...prev, reply]);
    } finally {
      setIsTyping(false);
    }
  };

  // Simpan menu rekomendasi AI ke makanan hari ini (otomatis tampil di halaman Meals),
  // lalu tampilkan kartu sukses. Pengguna tetap di halaman Chat.
  // Jika sudah pernah ditambahkan, tombol "Added to Daily Meals" tidak menyimpan lagi (tidak dobel).
  const handleAddRecipe = async (recipe: RecipeRecommendation) => {
    if (addingRecipeId || isRecipeAdded(recipe.id)) return;
    const today = startOfDay(new Date());

    setAddingRecipeId(recipe.id);
    try {
      const { title, calories, protein, carbs, fats, mealType } = recipe;
      const { entry } = await logMeal({
        date: today,
        type: mealType,
        menu: { name: title, calories, protein, carbs, fats },
        saveToMyMeals: false,
        source: 'ai',
      });
      linkRecipe(recipe.id, entry.id);
      setSelectedDate(today); // Saat halaman Meals dibuka, langsung tampil hari ini
      setAddedPopup({ visible: true, mealId: entry.id });
    } catch (error) {
      showError('Gagal menyimpan', error instanceof Error ? error.message : String(error));
    } finally {
      setAddingRecipeId(null);
    }
  };

  const closeAddedPopup = () => setAddedPopup((prev) => ({ ...prev, visible: false }));

  // Tombol Cancel di kartu sukses membatalkan (menghapus) menu yang baru ditambahkan
  const handleCancelAdded = async () => {
    const { mealId } = addedPopup;
    if (!mealId || undoing) {
      closeAddedPopup();
      return;
    }
    setUndoing(true);
    try {
      await deleteMealEntry(mealId);
      unlinkMeal(mealId); // Tombol kartu menu kembali menjadi "Add to Daily Meals"
      closeAddedPopup();
    } catch (error) {
      showError('Gagal membatalkan', error instanceof Error ? error.message : String(error));
    } finally {
      setUndoing(false);
    }
  };

  // Tombol "Recipe": kolom pesan diisi permintaan resep, lalu terkirim otomatis dengan mode 'recipe'
  // (server memakai aturan khusus resep). Jawaban AI (bahan & langkah memasak) muncul di chat.
  const handleRecipePress = (recipe: RecipeRecommendation) => {
    if (isTyping || autoSending) return;
    const prompt = recipePrompt(recipe);
    setDraft(prompt);
    setAutoSending(true);
    autoSendTimer.current = setTimeout(() => {
      autoSendTimer.current = null;
      setDraft('');
      setAutoSending(false);
      handleSend(prompt, 'recipe');
    }, AUTO_SEND_DELAY_MS);
  };

  const data = isTyping ? [...messages, TYPING_MESSAGE] : messages;
  const scrollToBottom = () => listRef.current?.scrollToEnd({ animated: true });

  // Saat keyboard terbuka, jarak untuk home indicator tidak diperlukan lagi
  const inputBottomPadding = keyboardVisible ? 8 : Math.max(insets.bottom, 12) + 8;

  return (
    // Android edge-to-edge tidak otomatis mengecilkan layar saat keyboard muncul,
    // jadi behavior 'padding' dipakai di kedua platform.
    <KeyboardAvoidingView style={styles.container} behavior="padding">
      <ChatHeader
        onBackPress={handleBack}
        onMenuPress={() => {}} // nanti diganti ke menu opsi chat
      />

      <FlatList
        ref={listRef}
        data={data}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={scrollToBottom} // Pesan baru masuk
        onLayout={scrollToBottom}            // Tinggi list berubah karena keyboard
        renderItem={({ item, index }) => {
          const prev = data[index - 1];
          const { recipe } = item;
          const showDate = !prev || isDifferentDay(prev.createdAt, item.createdAt);

          return (
            <View>
              {showDate && <DateSeparator date={item.createdAt} />}
              <MessageBubble
                message={item}
                isRecipeAdded={!!recipe && isRecipeAdded(recipe.id)}
                isRecipeAdding={!!recipe && addingRecipeId === recipe.id}
                onAddRecipePress={recipe ? () => handleAddRecipe(recipe) : undefined}
                onRecipePress={recipe ? () => handleRecipePress(recipe) : undefined}
              />
            </View>
          );
        }}
      />

      <View style={[styles.inputWrapper, { paddingBottom: inputBottomPadding }]}>
        <ChatInput
          value={draft}
          onChangeText={setDraft}
          onSend={handleSend}
          onMicPress={() => {}} // nanti diganti ke input suara
          disabled={isTyping || autoSending}
        />
      </View>

      <SuccessPopup
        visible={addedPopup.visible}
        message="Your food is added to daily meals"
        busy={undoing}
        onClose={closeAddedPopup}
        onCancel={handleCancelAdded}
        onConfirm={closeAddedPopup}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.cream,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  inputWrapper: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
});
