import { ComponentRef, useEffect, useRef, useState } from 'react';
import { ScrollView, Alert } from 'react-native';
import { globalStyles } from '@/styles/global';
import { useTabBarSpace } from '@/hooks/useTabBarSpace';
import { useKeyboardHeight } from '@/hooks/useKeyboardHeight';
import { getQuoteOfTheDay } from '@/constants/quotes';
import QuoteCard from '@/components/health/QuoteCard';
import HydrationCard from '@/components/health/HydrationCard';

// Data contoh — nanti diganti dari API (tabel log_asupan_air)
const HYDRATION_TARGET = 3000; // ml
const INITIAL_CONSUMED = 1850; // ml

export default function HealthScreen() {
  const tabBarSpace = useTabBarSpace();
  const keyboardHeight = useKeyboardHeight();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  const [consumed, setConsumed] = useState(INITIAL_CONSUMED);
  const quote = getQuoteOfTheDay();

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
        consumed={consumed}
        target={HYDRATION_TARGET}
        onAddWater={(ml) => setConsumed((prev) => prev + ml)}
        onEditTarget={() => Alert.alert('Edit Target', 'Form edit target minum menyusul.')}
      />
    </ScrollView>
  );
}
