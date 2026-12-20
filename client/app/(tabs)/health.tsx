import { ComponentRef, useCallback, useEffect, useRef, useState } from 'react';
import { ScrollView } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { globalStyles } from '@/styles/global';
import { useTabBarSpace } from '@/hooks/useTabBarSpace';
import { useKeyboardHeight } from '@/hooks/useKeyboardHeight';
import { getQuoteOfTheDay } from '@/constants/quotes';
import { addWater, fetchHydration, Hydration } from '@/services/hydration';
import { showError, showMessage } from '@/utils/confirm';
import QuoteCard from '@/components/health/QuoteCard';
import HydrationCard from '@/components/health/HydrationCard';

export default function HealthScreen() {
  const tabBarSpace = useTabBarSpace();
  const keyboardHeight = useKeyboardHeight();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const quote = getQuoteOfTheDay();

  // ---------- Minum air hari ini (server: /api/hydration) ----------
  const [hydration, setHydration] = useState<Hydration | null>(null);

  // Dimuat ulang setiap kembali ke tab ini (target ikut berubah jika berat badan diubah).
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
      showError('Gagal menyimpan', e instanceof Error ? e.message : String(e));
    }
  };

  // Saat keyboard terbuka, gulir ke bawah agar input Log Hydration tetap terlihat
  useEffect(() => {
    if (keyboardHeight > 0) {
      requestAnimationFrame(() => scrollRef.current?.scrollToEnd({ animated: true }));
    }
  }, [keyboardHeight]);

  return (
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
        onEditTarget={() =>
          showMessage(
            'Target minum',
            'Target dihitung otomatis: 35 ml x berat badan. Ubah berat badan di Home (Update Weight) atau Profile > Personal Details.',
          )
        }
      />
    </ScrollView>
  );
}
