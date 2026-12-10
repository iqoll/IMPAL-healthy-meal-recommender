// shared/BottomSheet.tsx
// Pop up dari bawah yang bisa di-swipe ke bawah untuk menutup.
// Tanpa library tambahan (hanya Modal + Animated + PanResponder bawaan React Native).
//
// Pakai:
//   <BottomSheet visible={show} onClose={() => setShow(false)}>
//     ...isi pop up...
//   </BottomSheet>
import { ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
  heightRatio?: number;      // Tinggi sheet relatif terhadap layar (default 95%)
  closeThreshold?: number;   // Jarak swipe (rasio tinggi sheet) agar sheet tertutup
  onBackPress?: () => void;  // Tombol back Android (default: sama dengan onClose)
  swipeArea?: 'sheet' | 'handle'; // 'handle' jika isi sheet bisa di-scroll, agar gesture tidak berebut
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
}: BottomSheetProps) {
  const { height: windowHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const sheetHeight = windowHeight * heightRatio;

  const translateY = useRef(new Animated.Value(sheetHeight)).current;
  const [mounted, setMounted] = useState(visible);

  // Simpan onClose terbaru di ref supaya PanResponder tidak memakai versi lama
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Buka / tutup dengan animasi
  useEffect(() => {
    if (visible) {
      translateY.setValue(sheetHeight);
      setMounted(true);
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
          g.dy > 8 && Math.abs(g.dy) > Math.abs(g.dx),
        onPanResponderGrant: () => Keyboard.dismiss(),
        onPanResponderMove: (_, g) => {
          translateY.setValue(Math.max(0, g.dy)); // tidak boleh ditarik ke atas
        },
        onPanResponderRelease: (_, g) => {
          const shouldClose = g.dy > sheetHeight * closeThreshold || g.vy > 0.8;
          if (shouldClose) {
            onCloseRef.current();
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
    [sheetHeight, closeThreshold, translateY],
  );

  const backdropOpacity = translateY.interpolate({
    inputRange: [0, sheetHeight],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onBackPress} // tombol back Android
    >
      {/* Saat keyboard muncul, sheet memendek dari bawah dan tepi atasnya tetap di tempat */}
      <KeyboardAvoidingView style={styles.root} behavior="padding">
        {/* Area gelap di belakang, tap untuk menutup */}
        <Animated.View style={[StyleSheet.absoluteFill, { opacity: backdropOpacity }]}>
          <Pressable style={styles.backdrop} onPress={onClose} />
        </Animated.View>

        <Animated.View
          style={[
            styles.sheet,
            {
              height: sheetHeight,
              marginTop: windowHeight - sheetHeight,
              paddingBottom: Math.max(insets.bottom, 16),
              transform: [{ translateY }],
            },
          ]}
          {...(swipeArea === 'sheet' ? panResponder.panHandlers : null)}
        >
          <View
            style={styles.handleArea}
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