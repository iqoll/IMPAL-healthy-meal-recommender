// components/health/EditTargetSheet.tsx
// Bottom sheet untuk mengedit target hydration (swipe-down untuk menutup)
import { useCallback, useEffect, useMemo, useState } from 'react';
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

interface EditTargetFormProps {
  currentTarget: number; // ml
  onClose: () => void;
  // Simpan ke server. Jika gagal, lempar error: sheet tetap terbuka agar isian tidak hilang.
  onSave: (newTarget: number) => Promise<void>;
}

interface EditTargetSheetProps extends EditTargetFormProps {
  visible: boolean;
}

// Form dipasang ulang setiap dibuka, jadi isian & animasinya selalu mulai dari target saat ini
export default function EditTargetSheet({ visible, ...formProps }: EditTargetSheetProps) {
  return visible ? <EditTargetForm {...formProps} /> : null;
}

function EditTargetForm({ currentTarget, onClose, onSave }: EditTargetFormProps) {
  const [value, setValue] = useState(String(currentTarget));
  const [saving, setSaving] = useState(false);
  const [translateY] = useState(() => new Animated.Value(SCREEN_HEIGHT));

  const parsed = parseInt(value.replace(/\D/g, ''), 10);
  const isValid = !isNaN(parsed) && parsed >= MIN_TARGET && parsed <= MAX_TARGET;

  // Animasi masuk
  useEffect(() => {
    Animated.spring(translateY, {
      toValue: 0,
      useNativeDriver: true,
      bounciness: 4,
    }).start();
  }, [translateY]);

  const slideOut = useCallback(() => {
    Keyboard.dismiss();
    Animated.timing(translateY, {
      toValue: SCREEN_HEIGHT,
      duration: 220,
      useNativeDriver: true,
    }).start(() => onClose());
  }, [onClose, translateY]);

  const close = () => {
    if (!saving) slideOut();
  };

  // Swipe-down dipasang di area handle + judul saja agar tidak bentrok dengan input
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) =>
          !saving && g.dy > 5 && Math.abs(g.dy) > Math.abs(g.dx),
        onPanResponderMove: (_, g) => {
          if (g.dy > 0) translateY.setValue(g.dy);
        },
        onPanResponderRelease: (_, g) => {
          if (g.dy > 120 || g.vy > 0.8) {
            slideOut();
          } else {
            Animated.spring(translateY, { toValue: 0, useNativeDriver: true }).start();
          }
        },
      }),
    [saving, slideOut, translateY],
  );

  const adjust = (delta: number) => {
    const base = isNaN(parsed) ? currentTarget : parsed;
    const next = Math.min(MAX_TARGET, Math.max(MIN_TARGET, base + delta));
    setValue(String(next));
  };

  const handleSave = async () => {
    if (!isValid || saving) return;
    setSaving(true);
    try {
      await onSave(parsed);
      slideOut();
    } catch {
      setSaving(false); // Pesan error ditampilkan oleh pemanggil (onSave)
    }
  };

  return (
    <Modal visible transparent animationType="none" onRequestClose={close}>
      {/* 'padding' di kedua platform: Android edge-to-edge tidak otomatis menggeser isi saat keyboard muncul */}
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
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
            style={[styles.saveBtn, (!isValid || saving) && styles.saveBtnDisabled]}
            onPress={handleSave}
            disabled={!isValid || saving}
            activeOpacity={0.85}
          >
            <Text style={styles.saveText}>{saving ? 'Menyimpan...' : 'Simpan Target'}</Text>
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
    // Di web lebar input tidak mengikuti isinya seperti di HP; 150 cukup untuk 5 digit
    ...Platform.select({ web: { width: 150 } }),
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