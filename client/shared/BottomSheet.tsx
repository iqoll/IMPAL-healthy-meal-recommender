// shared/BottomSheet.tsx
// Pop up dari bawah yang bisa di-swipe ke bawah untuk menutup.
// Tanpa library tambahan (hanya Modal + Animated + PanResponder bawaan React Native).
//
// Pakai:
//   <BottomSheet visible={show} onClose={() => setShow(false)}>
//     ...isi pop up...
//   </BottomSheet>
import { ReactNode, useEffect, useMemo, useState } from 'react';
import {
  Animated,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
  Pressable,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
  heightRatio?: number | 'auto';          // Tinggi sheet relatif terhadap layar (default 95%), atau 'auto' mengikuti isi
  closeThreshold?: number;                // Jarak swipe (rasio tinggi sheet) agar sheet tertutup
  onBackPress?: () => void;               // Tombol back Android (default: sama dengan onClose)
  swipeArea?: 'sheet' | 'handle';         // 'handle' jika isi sheet bisa di-scroll, agar gesture tidak berebut
  dismissible?: boolean;                  // false saat sedang menyimpan agar sheet tidak bisa ditutup
  backdropColor?: string;                 // Warna backdrop (default rgba(0, 0, 0, 0.25))
  sheetStyle?: StyleProp<ViewStyle>;      // Override style kontainer sheet bila perlu
  handleAreaStyle?: StyleProp<ViewStyle>; // Override style area drag handle bila perlu
}

const BACKDROP_COLOR = 'rgba(0, 0, 0, 0.25)';
const HANDLE_COLOR = '#D9D9D9';

export default function BottomSheet({
  visible,
  onClose,
  children,
  heightRatio = 0.95,
  closeThreshold = 0.25,
  onBackPress = onClose,
  swipeArea = 'sheet',
  dismissible = true,
  backdropColor = BACKDROP_COLOR,
  sheetStyle,
  handleAreaStyle,
}: BottomSheetProps) {
  const { height: windowHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isAutoHeight = heightRatio === 'auto';
  const sheetHeight = isAutoHeight ? windowHeight : windowHeight * heightRatio;

  const [translateY] = useState(() => new Animated.Value(sheetHeight));
  const [mounted, setMounted] = useState(visible);
  const [measuredHeight, setMeasuredHeight] = useState(0);

  if (visible && !mounted) {
    setMounted(true);
  }

  // Buka / tutup dengan animasi
  useEffect(() => {
    if (visible) {
      translateY.setValue(sheetHeight);
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: true,
        bounciness: 0,
        speed: 14,
      }).start();
    } else if (mounted) {
      Keyboard.dismiss();
      Animated.timing(translateY, {
        toValue: sheetHeight,
        duration: 220,
        useNativeDriver: true,
      }).start(() => setMounted(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  // Gesture swipe ke bawah
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) =>
          dismissible && g.dy > 8 && Math.abs(g.dy) > Math.abs(g.dx),
        onPanResponderGrant: () => Keyboard.dismiss(),
        onPanResponderMove: (_, g) => {
          translateY.setValue(Math.max(0, g.dy)); // tidak boleh ditarik ke atas
        },
        onPanResponderRelease: (_, g) => {
          const baseHeight = isAutoHeight ? (measuredHeight || 440) : sheetHeight;
          const shouldClose = g.dy > baseHeight * closeThreshold || g.vy > 0.8;
          if (shouldClose && dismissible) {
            onClose();
          } else {
            Animated.spring(translateY, {
              toValue: 0,
              useNativeDriver: true,
              bounciness: 0,
            }).start();
          }
        },
        onPanResponderTerminate: () => {
          Animated.spring(translateY, { toValue: 0, useNativeDriver: true }).start();
        },
      }),
    [sheetHeight, isAutoHeight, measuredHeight, closeThreshold, dismissible, onClose, translateY],
  );

  const backdropOpacity = translateY.interpolate({
    inputRange: [0, sheetHeight],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  const handleBackdropPress = () => {
    if (dismissible) onClose();
  };

  const handleRequestClose = () => {
    if (dismissible) onBackPress();
  };

  // Saat tertutup penuh, jangan render Modal & isi sheet di memory
  if (!mounted) return null;

  return (
    <Modal
      visible
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={handleRequestClose} // tombol back Android
    >
      {/* Saat keyboard muncul, sheet memendek dari bawah dan tepi atasnya tetap di tempat */}
      <KeyboardAvoidingView style={styles.root} behavior="padding">
        {/* Area gelap di belakang, tap untuk menutup */}
        <Animated.View style={[StyleSheet.absoluteFill, { opacity: backdropOpacity }]}>
          <Pressable
            style={[styles.backdrop, { backgroundColor: backdropColor }]}
            onPress={handleBackdropPress}
          />
        </Animated.View>

        <Animated.View
          onLayout={(e) => {
            if (isAutoHeight) {
              const nextHeight = e.nativeEvent.layout.height;
              if (nextHeight !== measuredHeight) setMeasuredHeight(nextHeight);
            }
          }}
          style={[
            styles.sheet,
            isAutoHeight
              ? { paddingBottom: Math.max(insets.bottom, 16) }
              : {
                  height: sheetHeight,
                  marginTop: windowHeight - sheetHeight,
                  paddingBottom: Math.max(insets.bottom, 16),
                },
            sheetStyle,
            { transform: [{ translateY }] },
          ]}
          {...(swipeArea === 'sheet' ? panResponder.panHandlers : null)}
        >
          <View
            style={[styles.handleArea, handleAreaStyle]}
            {...(swipeArea === 'handle' ? panResponder.panHandlers : null)}
          >
            <View style={styles.handle} />
          </View>
          {children}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    flex: 1,
    backgroundColor: BACKDROP_COLOR,
  },
  sheet: {
    flexShrink: 1,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 32,
    overflow: 'hidden',
  },
  handleArea: {
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 32,
  },
  handle: {
    width: 80,
    height: 8,
    borderRadius: 4,
    backgroundColor: HANDLE_COLOR,
  },
});
