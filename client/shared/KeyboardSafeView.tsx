import { ReactNode, useState } from 'react';
import { KeyboardAvoidingView, LayoutChangeEvent, Platform, StyleProp, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useKeyboardHeight } from '@/hooks/useKeyboardHeight';
import { keyboardSpace } from '@/utils/keyboardSpace';

interface KeyboardSafeViewProps {
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}

// Pengganti KeyboardAvoidingView untuk layar penuh (sampai tepi bawah HP).
// KeyboardAvoidingView memakai posisi keyboard yang dilaporkan HP. Di sebagian Android (mis. Samsung A55)
// posisinya terlalu tinggi, sehingga isi layar terdorong dua kali dan hilang.
export default function KeyboardSafeView({ style, children }: KeyboardSafeViewProps) {
  if (Platform.OS === 'ios') {
    return <KeyboardAvoidingView style={style} behavior="padding">{children}</KeyboardAvoidingView>;
  }
  return <AndroidKeyboardView style={style}>{children}</AndroidKeyboardView>;
}

function AndroidKeyboardView({ style, children }: KeyboardSafeViewProps) {
  const insets = useSafeAreaInsets();
  const keyboardHeight = useKeyboardHeight();
  const [size, setSize] = useState({ width: 0, full: 0, current: 0 });

  const handleLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setSize((prev) => ({
      width,
      current: height,
      full: width === prev.width ? Math.max(prev.full, height) : height, // Lebar berubah = layar diputar
    }));
  };

  const space = keyboardSpace({
    keyboardHeight,
    navigationBar: insets.bottom,
    fullHeight: size.full,
    currentHeight: size.current,
  });

  return (
    <View style={style} onLayout={handleLayout}>
      {children}
      <View style={{ height: space }} />
    </View>
  );
}
