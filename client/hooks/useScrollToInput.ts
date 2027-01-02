import { ComponentRef, useCallback, useRef } from 'react';
import { FocusEvent, Keyboard, LayoutChangeEvent, ScrollView, View } from 'react-native';

const SPACE_BELOW = 28; // Ruang di bawah kolom untuk tepi kartu dan pesan error

// Menggulir secukupnya agar kolom yang sedang diketik tidak tertutup keyboard.
// Pasang scrollRef + onScrollLayout di ScrollView, contentRef di View pembungkus isinya,
// dan onInputFocus di setiap TextInput.
export function useScrollToInput() {
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const contentRef = useRef<ComponentRef<typeof View>>(null);
  const input = useRef<FocusEvent['currentTarget'] | null>(null);
  const visibleHeight = useRef(0);

  const scrollToInput = useCallback(() => {
    const content = contentRef.current;
    const field = input.current;
    if (!content || !field || typeof field === 'number') return;
    field.measureLayout(content, (_x, y, _width, height) => {
      const target = Math.min(y, y + height + SPACE_BELOW - visibleHeight.current);
      scrollRef.current?.scrollTo({ y: Math.max(0, target), animated: true });
    });
  }, []);

  // Keyboard baru terbuka: area isi mengecil. Posisi baru dihitung setelah ukurannya benar-benar berubah,
  // karena lama munculnya keyboard berbeda di tiap HP.
  const onScrollLayout = useCallback((event: LayoutChangeEvent) => {
    const { height } = event.nativeEvent.layout;
    const shrunk = height < visibleHeight.current;
    visibleHeight.current = height;
    if (shrunk) scrollToInput();
  }, [scrollToInput]);

  // Pindah kolom saat keyboard sudah terbuka: ukuran area isi tidak berubah
  const onInputFocus = useCallback((event: FocusEvent) => {
    input.current = event.currentTarget;
    if (Keyboard.isVisible()) scrollToInput();
  }, [scrollToInput]);

  const resetScroll = useCallback(() => {
    input.current = null;
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, []);

  return { scrollRef, contentRef, onScrollLayout, onInputFocus, resetScroll };
}
