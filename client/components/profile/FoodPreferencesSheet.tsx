import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Modal,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  FOOD_OPTIONS,
  FoodPreferences,
  PreferenceCategory,
} from '@/models/FoodPreferences';
import { foodPreferencesService } from '@/services/FoodPreferencesService';
import PreferenceChip from './PreferenceChip';

const SCREEN_HEIGHT = Dimensions.get('window').height;
const SHEET_HEIGHT = SCREEN_HEIGHT * 0.88;
const DISMISS_DISTANCE = 120;
const DISMISS_VELOCITY = 0.8;

const SECTIONS: { key: PreferenceCategory; title: string }[] = [
  { key: 'diets', title: 'Diets' },
  { key: 'cuisines', title: 'Cuisines' },
  { key: 'ingredients', title: 'Ingredients' },
];

interface Props {
  visible: boolean;
  initialValue?: FoodPreferences;
  onClose: () => void;
  onSaved?: (prefs: FoodPreferences) => void;
}

export default function FoodPreferencesSheet({
  visible,
  initialValue,
  onClose,
  onSaved,
}: Props) {
  const insets = useSafeAreaInsets();
  const [draft, setDraft] = useState<FoodPreferences>(
    initialValue ?? FoodPreferences.empty()
  );
  const [saving, setSaving] = useState(false);

  const translateY = useRef(new Animated.Value(SHEET_HEIGHT)).current;

  // Reset draft + animasi masuk setiap sheet dibuka
  useEffect(() => {
    if (!visible) return;
    setDraft(initialValue ?? FoodPreferences.empty());
    translateY.setValue(SHEET_HEIGHT);
    Animated.spring(translateY, {
      toValue: 0,
      useNativeDriver: true,
      bounciness: 0,
      speed: 14,
    }).start();
  }, [visible]); // eslint-disable-line react-hooks/exhaustive-deps

  const dismiss = useCallback(() => {
    Animated.timing(translateY, {
      toValue: SHEET_HEIGHT,
      duration: 220,
      useNativeDriver: true,
    }).start(() => onClose());
  }, [onClose, translateY]);

  // PanResponder dibuat sekali, jadi akses dismiss lewat ref agar tidak stale
  const dismissRef = useRef(dismiss);
  dismissRef.current = dismiss;

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) =>
          g.dy > 5 && Math.abs(g.dy) > Math.abs(g.dx),
        onPanResponderMove: (_, g) => {
          if (g.dy > 0) translateY.setValue(g.dy);
        },
        onPanResponderRelease: (_, g) => {
          if (g.dy > DISMISS_DISTANCE || g.vy > DISMISS_VELOCITY) {
            dismissRef.current();
          } else {
            Animated.spring(translateY, {
              toValue: 0,
              useNativeDriver: true,
              bounciness: 4,
            }).start();
          }
        },
      }),
    [translateY]
  );

  const backdropOpacity = translateY.interpolate({
    inputRange: [0, SHEET_HEIGHT],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  const handleToggle = (category: PreferenceCategory, value: string) => {
    setDraft((prev) => prev.toggle(category, value));
  };

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await foodPreferencesService.save(draft);
      onSaved?.(draft);
      dismiss();
    } catch (e) {
      console.warn('Failed to save food preferences', e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={dismiss}
    >
      <View style={styles.root}>
        <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={dismiss} />
        </Animated.View>

        <Animated.View
          style={[styles.sheet, { height: SHEET_HEIGHT, transform: [{ translateY }] }]}
        >
          {/* Area header = area drag (handle + back + judul) */}
          <View {...panResponder.panHandlers}>
            <View style={styles.handle} />
            <View style={styles.header}>
              <Pressable onPress={dismiss} hitSlop={12} style={styles.backBtn}>
                <Ionicons name="arrow-back" size={24} color="#1A1A1A" />
              </Pressable>
              <Text style={styles.title}>Food Preferences</Text>
              <Text style={styles.subtitle}>
                Please tell us about your dietary preferences, favorite cuisines,
                and prefered food product. This will help us to improve your health.
              </Text>
            </View>
          </View>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {SECTIONS.map(({ key, title }) => (
              <View key={key} style={styles.section}>
                <Text style={styles.sectionTitle}>{title}</Text>
                <View style={styles.chipWrap}>
                  {FOOD_OPTIONS[key].map((option) => (
                    <PreferenceChip
                      key={option}
                      label={option}
                      selected={draft.isSelected(key, option)}
                      onPress={() => handleToggle(key, option)}
                    />
                  ))}
                </View>
              </View>
            ))}
          </ScrollView>

          <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
            <Pressable
              onPress={handleSave}
              disabled={saving}
              style={({ pressed }) => [
                styles.saveBtn,
                (pressed || saving) && { opacity: 0.85 },
              ]}
            >
              <Text style={styles.saveText}>{saving ? 'Saving...' : 'Save'}</Text>
            </Pressable>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    overflow: 'hidden',
  },
  handle: {
    alignSelf: 'center',
    width: 80,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E0E0E0',
    marginTop: 12,
  },
  header: { paddingHorizontal: 24, paddingTop: 28 },
  backBtn: { alignSelf: 'flex-start', marginBottom: 12 },
  title: {
    fontFamily: 'Jakarta-Medium',
    fontSize: 24,
    color: '#1A1A1A',
  },
  subtitle: {
    fontFamily: 'Jakarta-Regular',
    fontSize: 12,
    lineHeight: 16,
    color: '#6B6B6B',
    marginTop: 6,
    marginBottom: 8,
  },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 24, paddingTop: 8, paddingBottom: 24 },
  section: { marginTop: 16 },
  sectionTitle: {
    fontFamily: 'Jakarta-Medium',
    fontSize: 20,
    color: '#1A1A1A',
    marginBottom: 12,
  },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  footer: { paddingHorizontal: 24, paddingTop: 12 },
  saveBtn: {
    backgroundColor: '#FF6418',
    borderRadius: 999,
    paddingVertical: 16,
    alignItems: 'center',
  },
  saveText: {
    fontFamily: 'Jakarta-Medium',
    fontSize: 16,
    color: '#FFFFFF',
  },
});