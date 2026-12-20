// components/health/EditTargetSheet.tsx
// Bottom sheet untuk mengedit target hydration (swipe-down untuk menutup)
import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Text } from '@/shared/AppText';
import { fonts } from '@/styles/global';

const SCREEN_HEIGHT = Dimensions.get('window').height;
const MIN_TARGET = 500;   // ml
const MAX_TARGET = 10000; // ml
const STEP = 250;         // ml
const PRESETS = [2000, 2500, 3000, 3500];

interface EditTargetSheetProps {
  visible: boolean;
  currentTarget: number; // ml
  onClose: () => void;
  onSaved: (newTarget: number) => void;
}

export default function EditTargetSheet({
  visible,
  currentTarget,
  onClose,
  onSaved,
}: EditTargetSheetProps) {
  const [value, setValue] = useState(String(currentTarget));
  const translateY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;

  const parsed = parseInt(value.replace(/\D/g, ''), 10);
  const isValid = !isNaN(parsed) && parsed >= MIN_TARGET && parsed <= MAX_TARGET;

  // Reset nilai & animasi masuk setiap sheet dibuka
  useEffect(() => {
    if (visible) {
      setValue(String(currentTarget));
      translateY.setValue(SCREEN_HEIGHT);
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: true,
        bounciness: 4,
      }).start();
    }
  }, [visible, currentTarget, translateY]);

  const close = () => {
    Keyboard.dismiss();
    Animated.timing(translateY, {
      toValue: SCREEN_HEIGHT,
      duration: 220,
      useNativeDriver: true,
    }).start(() => onClose());
  };

  // Swipe-down dipasang di area handle + judul saja agar tidak bentrok dengan input
  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => g.dy > 5 && Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderMove: (_, g) => {
        if (g.dy > 0) translateY.setValue(g.dy);
      },
      onPanResponderRelease: (_, g) => {
        if (g.dy > 120 || g.vy > 0.8) {
          Keyboard.dismiss();
          Animated.timing(translateY, {
            toValue: SCREEN_HEIGHT,
            duration: 200,
            useNativeDriver: true,
          }).start(() => onClose());
        } else {
          Animated.spring(translateY, { toValue: 0, useNativeDriver: true }).start();
        }
      },
    }),
  ).current;

  const adjust = (delta: number) => {
    const base = isNaN(parsed) ? currentTarget : parsed;
    const next = Math.min(MAX_TARGET, Math.max(MIN_TARGET, base + delta));
    setValue(String(next));
  };

  const handleSave = () => {
    if (!isValid) return;
    Keyboard.dismiss();
    Animated.timing(translateY, {
      toValue: SCREEN_HEIGHT,
      duration: 220,
      useNativeDriver: true,
    }).start(() => {
      onSaved(parsed);
      onClose();
    });
  };

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={close}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Backdrop: tap di luar sheet untuk menutup */}
        <Pressable style={styles.backdrop} onPress={close} />

        <Animated.View style={[styles.sheet, { transform: [{ translateY }] }]}>
          <View {...panResponder.panHandlers}>
            <View style={styles.handle} />
            <Text style={styles.title}>Edit Hydration Target</Text>
            <Text style={styles.subtitle}>Atur target minum harianmu</Text>
          </View>

          {/* Stepper + input angka */}
          <View style={styles.stepperRow}>
            <TouchableOpacity style={styles.stepBtn} onPress={() => adjust(-STEP)}>
              <Text style={styles.stepText}>−</Text>
            </TouchableOpacity>

            <View style={styles.inputWrap}>
              <TextInput
                value={value}
                onChangeText={(t) => setValue(t.replace(/\D/g, '').slice(0, 5))}
                keyboardType="number-pad"
                style={styles.input}
                selectTextOnFocus
                maxLength={5}
              />
              <Text style={styles.unit}>ml</Text>
            </View>

            <TouchableOpacity style={styles.stepBtn} onPress={() => adjust(STEP)}>
              <Text style={styles.stepText}>+</Text>
            </TouchableOpacity>
          </View>

          {!isValid && (
            <Text style={styles.error}>
              Target harus antara {MIN_TARGET} – {MAX_TARGET} ml
            </Text>
          )}

          {/* Pilihan cepat */}
          <View style={styles.presetRow}>
            {PRESETS.map((p) => {
              const active = parsed === p;
              return (
                <TouchableOpacity
                  key={p}
                  style={[styles.preset, active && styles.presetActive]}
                  onPress={() => setValue(String(p))}
                >
                  <Text style={[styles.presetText, active && styles.presetTextActive]}>
                    {p.toLocaleString('id-ID')}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity
            style={[styles.saveBtn, !isValid && styles.saveBtnDisabled]}
            onPress={handleSave}
            disabled={!isValid}
            activeOpacity={0.85}
          >
            <Text style={styles.saveText}>Simpan Target</Text>
          </TouchableOpacity>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const ORANGE = '#FF6418';

const styles = StyleSheet.create({
  flex: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  handle: {
    alignSelf: 'center',
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#E0E0E0',
    marginTop: 10,
    marginBottom: 18,
  },
  title: {
    fontSize: 18,
    fontFamily: fonts.semiBold,
    color: '#111111',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13,
    fontFamily: fonts.regular,
    color: '#8E8E93',
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 24,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFF1E8',
    borderWidth: 1,
    borderColor: '#FFD2B8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: {
    fontSize: 24,
    fontFamily: fonts.semiBold,
    color: ORANGE,
    lineHeight: 28,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    flex: 1,
  },
  input: {
    fontSize: 44,
    fontFamily: fonts.semiBold,
    color: ORANGE,
    minWidth: 100,
    textAlign: 'center',
    padding: 0,
  },
  unit: {
    fontSize: 18,
    fontFamily: fonts.regular,
    color: '#8E8E93',
    marginLeft: 4,
  },
  error: {
    fontSize: 12,
    fontFamily: fonts.regular,
    color: '#E5484D',
    textAlign: 'center',
    marginTop: 8,
  },
  presetRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
  },
  preset: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#FFD2B8',
    backgroundColor: '#FFF8F3',
  },
  presetActive: { backgroundColor: ORANGE, borderColor: ORANGE },
  presetText: { fontSize: 14, fontFamily: fonts.regular, color: ORANGE },
  presetTextActive: { color: '#FFFFFF' },
  saveBtn: {
    marginTop: 28,
    height: 52,
    borderRadius: 26,
    backgroundColor: ORANGE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnDisabled: { opacity: 0.4 },
  saveText: { fontSize: 16, fontFamily: fonts.semiBold, color: '#FFFFFF' },
});