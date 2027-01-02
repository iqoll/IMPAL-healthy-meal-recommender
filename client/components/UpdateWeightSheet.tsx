import React, { ComponentRef, useRef, useState } from 'react';
import {
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Text as AppText } from '@/shared/AppText';
import BottomSheet from '@/shared/BottomSheet';
import { SCREEN_PADDING } from '@/constants/layout';
import { colors, fonts } from '@/styles/global';
import WeightEntry from '@/models/WeightEntry';
import WeekRange from '@/models/WeekRange';
import { showError } from '@/utils/confirm';

const ORANGE = '#F76300';
const TEXT_MUTED = '#9A9A9A';

// Day picker: 12 minggu penuh (7 hari/minggu), di-virtualisasi lewat FlatList
const WEEKS_SHOWN = 12;
const TOTAL_DAYS = WEEKS_SHOWN * WeekRange.DAYS_SHOWN;
const DAY_CHIP_WIDTH = 54;
const DAY_CHIP_GAP = 8;
const DAY_ITEM_STEP = DAY_CHIP_WIDTH + DAY_CHIP_GAP;
const DAY_LIST_WIDTH = TOTAL_DAYS * DAY_CHIP_WIDTH + (TOTAL_DAYS - 1) * DAY_CHIP_GAP;

// Ruler: dipecah per segmen 1 kg (10 tick = 100 px) dengan SVG agar hanya segmen terlihat yang dirender
const TICK_WIDTH = 10;
const SEGMENT_WIDTH = TICK_WIDTH * 10;
const SEGMENT_COUNT = WeightEntry.MAX_KG - WeightEntry.MIN_KG + 1;
const RULER_SEGMENTS = Array.from({ length: SEGMENT_COUNT }, (_, i) => i);
const MINOR_TICKS_PATH = Array.from({ length: 9 }, (_, i) => `M${(i + 1) * TICK_WIDTH + 5} 6V14`).join(' ');

interface UpdateWeightSheetProps {
  visible: boolean;
  initialWeightKg: number;
  weightForDate?: (date: Date) => number | undefined;
  onClose: () => void;
  onSaved: (entry: WeightEntry) => void | Promise<void>;
}

const RulerSegment = React.memo(function RulerSegment({ isLast }: { isLast: boolean }) {
  return (
    <Svg width={isLast ? TICK_WIDTH : SEGMENT_WIDTH} height={20}>
      <Path d="M5 1V19" stroke="#CFCFCF" strokeWidth={2} strokeLinecap="round" />
      {!isLast && <Path d={MINOR_TICKS_PATH} stroke="#EBEBEB" strokeWidth={2} strokeLinecap="round" />}
    </Svg>
  );
});

const renderRulerSegment = ({ item }: { item: number }) => (
  <RulerSegment isLast={item === SEGMENT_COUNT - 1} />
);

const getDayLayout = (_: unknown, index: number) => ({
  length: index < TOTAL_DAYS - 1 ? DAY_ITEM_STEP : DAY_CHIP_WIDTH,
  offset: index * DAY_ITEM_STEP,
  index,
});

const getRulerLayout = (_: unknown, index: number) => ({
  length: index === SEGMENT_COUNT - 1 ? TICK_WIDTH : SEGMENT_WIDTH,
  offset: index * SEGMENT_WIDTH,
  index,
});

const dayKey = (d: Date) => d.toISOString();
const numKey = (i: number) => String(i);

export default function UpdateWeightSheet({
  visible,
  initialWeightKg,
  weightForDate,
  onClose,
  onSaved,
}: UpdateWeightSheetProps) {
  const { width: windowWidth } = useWindowDimensions();
  const rulerWidth = windowWidth - SCREEN_PADDING * 2;

  const initialState = () => {
    const today = WeekRange.startOfDay(new Date());
    return {
      days: WeekRange.recentDays(WEEKS_SHOWN, today),
      selectedDate: today,
      weightKg: WeightEntry.normalize(weightForDate?.(today) ?? initialWeightKg ?? 60),
    };
  };

  const [state, setState] = useState(initialState);
  const [saving, setSaving] = useState(false);
  const [wasVisible, setWasVisible] = useState(visible);

  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) {
      setState(initialState());
      setSaving(false);
    }
  }

  const dayListRef = useRef<ComponentRef<typeof FlatList<Date>>>(null);
  const rulerRef = useRef<ComponentRef<typeof FlatList<number>>>(null);
  const { days, selectedDate, weightKg } = state;

  const scrollDaysToSelected = (viewportWidth: number) => {
    const index = days.findIndex((d) => WeekRange.isSameDay(d, selectedDate));
    if (index < 0) return;
    const center = index * DAY_ITEM_STEP + DAY_CHIP_WIDTH / 2;
    const offset = Math.max(0, Math.min(Math.max(0, DAY_LIST_WIDTH - viewportWidth), center - viewportWidth / 2));
    dayListRef.current?.scrollToOffset({ offset, animated: false });
  };

  const scrollRulerTo = (kg: number, animated: boolean) => {
    const offset = Math.round((kg - WeightEntry.MIN_KG) / WeightEntry.STEP_KG) * TICK_WIDTH;
    rulerRef.current?.scrollToOffset({ offset, animated });
  };

  const handleSelectDate = (date: Date) => {
    if (WeekRange.isFuture(date)) return;
    const recorded = weightForDate?.(date);
    if (recorded === undefined) {
      setState((prev) => ({ ...prev, selectedDate: date }));
      return;
    }
    const normalized = WeightEntry.normalize(recorded);
    setState((prev) => ({ ...prev, selectedDate: date, weightKg: normalized }));
    scrollRulerTo(normalized, true);
  };

  const handleRulerScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / TICK_WIDTH);
    const nextWeight = WeightEntry.normalize(WeightEntry.MIN_KG + index * WeightEntry.STEP_KG);
    setState((prev) => (prev.weightKg === nextWeight ? prev : { ...prev, weightKg: nextWeight }));
  };

  const handleUpdate = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await onSaved(new WeightEntry({ date: selectedDate, weightKg }));
      setSaving(false);
      onClose();
    } catch (error) {
      setSaving(false);
      showError(
        'Gagal menyimpan',
        error instanceof Error ? error.message : 'Berat badan belum tersimpan. Coba lagi ya.',
      );
    }
  };

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      heightRatio="auto"
      swipeArea="sheet"
      dismissible={!saving}
      backdropColor="rgba(0, 0, 0, 0.45)"
      sheetStyle={styles.sheet}
      handleAreaStyle={styles.handleArea}
    >
      {/* Day picker: geser horizontal untuk pilih tanggal (7 hari per minggu) */}
      <FlatList
        ref={dayListRef}
        data={days}
        extraData={selectedDate}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={dayKey}
        getItemLayout={getDayLayout}
        initialScrollIndex={TOTAL_DAYS - WeekRange.DAYS_SHOWN}
        initialNumToRender={7}
        maxToRenderPerBatch={7}
        windowSize={5}
        onLayout={(e) => scrollDaysToSelected(e.nativeEvent.layout.width)}
        renderItem={({ item: date, index }) => {
          const selected = WeekRange.isSameDay(date, selectedDate);
          const disabled = WeekRange.isFuture(date);
          return (
            <TouchableOpacity
              activeOpacity={0.7}
              disabled={disabled}
              onPress={() => handleSelectDate(date)}
              style={[
                styles.dayChip,
                index < TOTAL_DAYS - 1 && styles.dayChipSpacing,
                selected && styles.dayChipSelected,
                disabled && styles.dayChipDisabled,
              ]}
            >
              <AppText style={styles.dayLabel}>{WeekRange.labelOf(date)}</AppText>
              <AppText style={styles.dayNumber}>{date.getDate()}</AppText>
            </TouchableOpacity>
          );
        }}
      />

      {/* Nilai berat */}
      <View style={styles.valueRow}>
        <AppText style={styles.valueText}>{weightKg.toFixed(1)}</AppText>
        <AppText style={styles.unitText}>kg</AppText>
      </View>

      {/* Ruler: geser untuk ubah berat */}
      <View style={styles.rulerWrap}>
        <FlatList
          ref={rulerRef}
          data={RULER_SEGMENTS}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={numKey}
          getItemLayout={getRulerLayout}
          initialScrollIndex={Math.max(0, Math.floor(weightKg) - WeightEntry.MIN_KG)}
          initialNumToRender={6}
          maxToRenderPerBatch={6}
          windowSize={5}
          snapToInterval={TICK_WIDTH}
          decelerationRate="fast"
          scrollEventThrottle={16}
          onLayout={() => scrollRulerTo(weightKg, false)}
          onScroll={handleRulerScroll}
          contentContainerStyle={[
            styles.rulerContent,
            { paddingHorizontal: rulerWidth / 2 - TICK_WIDTH / 2 },
          ]}
          renderItem={renderRulerSegment}
        />
        <View style={styles.rulerIndicator} pointerEvents="none" />
      </View>

      <TouchableOpacity
        activeOpacity={0.85}
        onPress={handleUpdate}
        disabled={saving}
        style={[styles.updateBtn, saving && styles.updateBtnDisabled]}
      >
        <AppText style={styles.updateText}>{saving ? 'Saving...' : 'Update'}</AppText>
      </TouchableOpacity>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  sheet: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: SCREEN_PADDING,
    paddingBottom: 40,
  },
  handleArea: { paddingBottom: 28 },
  dayChip: {
    width: DAY_CHIP_WIDTH,
    height: 70,
    borderRadius: 20,
    backgroundColor: '#F7F7F7',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  dayChipSpacing: { marginRight: DAY_CHIP_GAP },
  dayChipSelected: { backgroundColor: '#FFE5D6' },
  dayChipDisabled: { opacity: 0.4 },
  dayLabel: { fontSize: 15, fontFamily: fonts.semiBold, color: '#000000' },
  dayNumber: { fontSize: 15, color: TEXT_MUTED },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    marginTop: 36,
    gap: 6,
  },
  valueText: { fontSize: 56, lineHeight: 68, fontFamily: fonts.bold, color: '#000000' },
  unitText: { fontSize: 22, color: TEXT_MUTED },
  rulerWrap: { marginTop: 16, height: 36, justifyContent: 'center' },
  rulerContent: { alignItems: 'center' },
  rulerIndicator: {
    position: 'absolute',
    alignSelf: 'center',
    width: 3,
    height: 32,
    borderRadius: 2,
    backgroundColor: ORANGE,
  },
  updateBtn: {
    marginTop: 40,
    height: 48,
    borderRadius: 24,
    backgroundColor: ORANGE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  updateBtnDisabled: { opacity: 0.6 },
  updateText: { fontSize: 16, fontFamily: fonts.semiBold, color: colors.surface },
});
