import { ComponentRef, useCallback, useEffect, useRef, useState } from 'react';
import { ScrollView } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { globalStyles } from '@/styles/global';
import { useTabBarSpace } from '@/hooks/useTabBarSpace';
import { useKeyboardHeight } from '@/hooks/useKeyboardHeight';
import { getQuoteOfTheDay } from '@/constants/quotes';
import { addWater, fetchHydration, Hydration, saveHydrationTarget } from '@/services/hydration';
import { showError } from '@/utils/confirm';
import QuoteCard from '@/components/health/QuoteCard';
import HydrationCard from '@/components/health/HydrationCard';
import EditTargetSheet from '@/components/health/EditTargetSheet';

const errorText = (error: unknown) => (error instanceof Error ? error.message : String(error));

export default function HealthScreen() {
  const tabBarSpace = useTabBarSpace();
  const keyboardHeight = useKeyboardHeight();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const quote = getQuoteOfTheDay();

  // ---------- Minum air hari ini (server: /api/hydration) ----------
  const [hydration, setHydration] = useState<Hydration | null>(null);

  // Dimuat ulang setiap kembali ke tab ini (target otomatis ikut berubah jika berat badan diubah).
  // Jika gagal, kartu tampil dengan angka kosong; pesan error muncul saat mencatat minum.
  useFocusEffect(
    useCallback(() => {
      fetchHydration(new Date()).then(setHydration).catch(() => {});
    }, []),
  );

  // Langsung ditambahkan di layar, lalu disamakan dengan jawaban server; gagal -> dikembalikan
  const handleAddWater = async (ml: number) => {
    setHydration((prev) => (prev ? { ...prev, consumedMl: prev.consumedMl + ml } : prev));
    try {
      setHydration(await addWater(new Date(), ml));
    } catch (e) {
      setHydration((prev) => (prev ? { ...prev, consumedMl: prev.consumedMl - ml } : prev));
      showError('Gagal menyimpan', errorText(e));
    }
  };

  // ---------- Edit Hydration Target (server: /api/hydration/target) ----------
  const [editVisible, setEditVisible] = useState(false);

  // Pop up baru dibuka setelah target dari server ada
  const openEditTarget = async () => {
    try {
      if (!hydration) setHydration(await fetchHydration(new Date()));
      setEditVisible(true);
    } catch (e) {
      showError('Target minum', errorText(e));
    }
  };

  // Error dilempar lagi supaya pop up tetap terbuka
  const handleSaveTarget = async (targetMl: number) => {
    try {
      setHydration(await saveHydrationTarget(new Date(), targetMl));
    } catch (e) {
      showError('Gagal menyimpan', errorText(e));
      throw e;
    }
  };

  // Saat keyboard terbuka, gulir ke bawah agar input Log Hydration tetap terlihat
  useEffect(() => {
    if (keyboardHeight > 0) {
      requestAnimationFrame(() => scrollRef.current?.scrollToEnd({ animated: true }));
    }
  }, [keyboardHeight]);

  return (
    <>
      <ScrollView
        ref={scrollRef}
        style={globalStyles.container}
        contentContainerStyle={{
          // Konten paling bawah tidak tertutup tab bar / keyboard
          paddingBottom: keyboardHeight > 0 ? keyboardHeight + 16 : tabBarSpace,
        }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <QuoteCard quote={quote} />

        <HydrationCard
          consumed={hydration?.consumedMl ?? 0}
          target={hydration?.targetMl ?? 0}
          onAddWater={handleAddWater}
          onEditTarget={openEditTarget}
        />
      </ScrollView>

      <EditTargetSheet
        visible={editVisible}
        currentTarget={hydration?.targetMl ?? 0}
        onClose={() => setEditVisible(false)}
        onSave={handleSaveTarget}
      />
    </>
  );
}
