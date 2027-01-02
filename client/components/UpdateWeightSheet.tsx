import React, { ComponentRef, useCallback, useRef, useState } from 'react';
import {
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { Text as AppText } from '@/shared/AppText';
import BottomSheet from '@/shared/BottomSheet';
import { SCREEN_PADDING } from '@/constants/layout';
import { colors, fonts } from '@/styles/global';
import WeightEntry from '@/models/WeightEntry';
import WeekRange from '@/models/WeekRange';
import { showError } from '@/utils/confirm';

// Warna lokal khusus sheet ini (token surface & font diambil dari styles/global & _layout.tsx)
const SHEET_COLORS = {
  orange: '#F76300',
  orangePale: '#FFE5D6',
  chipBg: '#F7F7F7',
  textMain: '#000000',
  textMuted: '#9A9A9A',
  track: '#EBEBEB',
  tickMajor: '#CFCFCF',
  backdrop: 'rgba(0, 0, 0, 0.45)',
};

// Day picker (scrollable beberapa minggu penuh, 7 hari per minggu)
const WEEKS_SHOWN = 12;
const DAY_CHIP_WIDTH = 54;
const DAY_CHIP_GAP = 8;
const DAY_ITEM_STEP = DAY_CHIP_WIDTH + DAY_CHIP_GAP;

// Ruler (geser kiri-kanan untuk ubah berat)
const TICK_WIDTH = 10; // jarak antar 0.1 kg
const TOTAL_TICKS =
  Math.round((WeightEntry.MAX_KG - WeightEntry.MIN_KG) / WeightEntry.STEP_KG) + 1;

interface UpdateWeightSheetProps {
  visible: boolean;
  initialWeightKg: number;
  /** Berat yang sudah tercatat di tanggal itu (jika ada), ditampilkan saat tanggal dipilih. */
  weightForDate?: (date: Date) => number | undefined;
  /** Dipanggil untuk menutup sheet (parent set visible=false). */
  onClose: () => void;
  /** Dipanggil saat tombol Update ditekan. Throw error kalau gagal -> sheet tetap terbuka. */
  onSaved: (entry: WeightEntry) => void | Promise<void>;
}

interface UpdateWeightContentProps extends Omit<UpdateWeightSheetProps, 'visible'> {
  saving: boolean;
  onSavingChange: (saving: boolean) => void;
}

/** Ticks digambar sekali saja (memo) supaya scroll tetap mulus. */
const Ruler = React.memo(function Ruler() {
  const ticks = [];
  for (let i = 0; i < TOTAL_TICKS; i++) {
    const isMajor = i % 10 === 0; // tiap 1 kg
    ticks.push(
      <View key={i} style={styles.tickSlot}>
        <View style={[styles.tick, isMajor && styles.tickMajor]} />
      </View>,
    );
  }
  return <View style={styles.rulerRow}>{ticks}</View>;
});

function UpdateWeightContent({
  initialWeightKg,
  weightForDate,
  onClose,
  onSaved,
  saving,
  onSavingChange,
}: UpdateWeightContentProps) {
  const { width: windowWidth } = useWindowDimensions();
  const rulerWidth = windowWidth - SCREEN_PADDING * 2;
  const rulerSideSpacer = rulerWidth / 2;

  const [days] = useState<Date[]>(() => WeekRange.recentDays(WEEKS_SHOWN));
  const [selectedDate, setSelectedDate] = useState<Date>(() => WeekRange.startOfDay(new Date()));
  const [weightKg, setWeightKg] = useState<number>(() =>
    WeightEntry.normalize(weightForDate?.(WeekRange.startOfDay(new Date())) ?? initialWeightKg ?? 60),
  );

  const dayScrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const rulerRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const dayViewportWidthRef = useRef(rulerWidth);
  const didInitialDayScrollRef = useRef(false);
  const didInitialRulerScrollRef = useRef(false);

  const scrollDaysToDate = useCallback(
    (targetDate: Date, animated: boolean) => {
      const index = days.findIndex((d) => WeekRange.isSameDay(d, targetDate));
      if (index < 0) return;
      const contentWidth = days.length * DAY_CHIP_WIDTH + Math.max(0, days.length - 1) * DAY_CHIP_GAP;
      const viewport = dayViewportWidthRef.current;
      const chipCenter = index * DAY_ITEM_STEP + DAY_CHIP_WIDTH / 2;
      const maxOffset = Math.max(0, contentWidth - viewport);
      const x = Math.max(0, Math.min(maxOffset, chipCenter - viewport / 2));
      dayScrollRef.current?.scrollTo({ x, animated });
    },
    [days],
  );

  const scrollRulerToWeight = useCallback((kg: number, animated: boolean) => {
    const index = Math.round((kg - WeightEntry.MIN_KG) / WeightEntry.STEP_KG);
    rulerRef.current?.scrollTo({ x: index * TICK_WIDTH, animated });
  }, []);

  const handleDayListLayout = (e: LayoutChangeEvent) => {
    dayViewportWidthRef.current = e.nativeEvent.layout.width;
    if (!didInitialDayScrollRef.current) {
      scrollDaysToDate(selectedDate, false);
    }
  };

  const handleDayContentSizeChange = (contentWidth: number) => {
    if (!didInitialDayScrollRef.current && contentWidth > 0) {
      didInitialDayScrollRef.current = true;
      scrollDaysToDate(selectedDate, false);
    }
  };

  const handleRulerLayout = () => {
    if (!didInitialRulerScrollRef.current) {
      scrollRulerToWeight(weightKg, false);
    }
  };

  const handleRulerContentSizeChange = (contentWidth: number) => {
    if (!didInitialRulerScrollRef.current && contentWidth > 0) {
      didInitialRulerScrollRef.current = true;
      scrollRulerToWeight(weightKg, false);
    }
  };

  const handleSelectDate = (date: Date) => {
    if (WeekRange.isFuture(date)) return;
    setSelectedDate(date);

    const recorded = weightForDate?.(date);
    if (recorded !== undefined) {
      // Tanggal ini sudah punya catatan: tampilkan beratnya
      const normalized = WeightEntry.normalize(recorded);
      setWeightKg(normalized);
      scrollRulerToWeight(normalized, true);
    }
  };

  const handleRulerScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / TICK_WIDTH);
    const nextWeight = WeightEntry.normalize(WeightEntry.MIN_KG + index * WeightEntry.STEP_KG);
    setWeightKg((prev) => (prev === nextWeight ? prev : nextWeight));
  };

  const handleUpdate = async () => {
    if (saving) return;
    const entry = new WeightEntry({ date: selectedDate, weightKg });

    onSavingChange(true);
    try {
      await onSaved(entry);
      onSavingChange(false);
      onClose();
    } catch (error) {
      onSavingChange(false);
      showError(
        'Gagal menyimpan',
        error instanceof Error ? error.message : 'Berat badan belum tersimpan. Coba lagi ya.',
      );
    }
  };

  return (
    <>
      {/* Day picker: geser horizontal untuk pilih tanggal (7 hari per minggu) */}
      <ScrollView
        ref={dayScrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        onLayout={handleDayListLayout}
        onContentSizeChange={handleDayContentSizeChange}
        contentContainerStyle={styles.daysRow}
      >
        {days.map((date) => {
          const selected = WeekRange.isSameDay(date, selectedDate);
          const disabled = WeekRange.isFuture(date);

          return (
            <TouchableOpacity
              key={date.toISOString()}
              activeOpacity={0.7}
              disabled={disabled}
              onPress={() => handleSelectDate(date)}
              style={[
                styles.dayChip,
                selected && styles.dayChipSelected,
                disabled && styles.dayChipDisabled,
              ]}
            >
              <AppText style={styles.dayLabel}>{WeekRange.labelOf(date)}</AppText>
              <AppText style={styles.dayNumber}>{date.getDate()}</AppText>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Nilai berat */}
      <View style={styles.valueRow}>
        <AppText style={styles.valueText}>{weightKg.toFixed(1)}</AppText>
        <AppText style={styles.unitText}>kg</AppText>
      </View>

      {/* Ruler: geser untuk ubah berat */}
      <View style={styles.rulerWrap}>
        <ScrollView
          ref={rulerRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={TICK_WIDTH}
          decelerationRate="fast"
          scrollEventThrottle={16}
          onLayout={handleRulerLayout}
          onContentSizeChange={handleRulerContentSizeChange}
          onScroll={handleRulerScroll}
          contentContainerStyle={{ paddingHorizontal: rulerSideSpacer - TICK_WIDTH / 2 }}
        >
          <Ruler />
        </ScrollView>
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
    </>
  );
}

export default function UpdateWeightSheet({
  visible,
  onClose,
  ...rest
}: UpdateWeightSheetProps) {
  // Setiap sheet dibuka ulang, remount isi agar tanggal & berat awal ter-reset
  // tanpa mengosongkan tampilan selama animasi tutup berlangsung.
  const [openKey, setOpenKey] = useState(0);
  const [wasVisible, setWasVisible] = useState(visible);
  const [saving, setSaving] = useState(false);

  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) {
      setOpenKey((k) => k + 1);
      setSaving(false);
    }
  }

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      heightRatio="auto"
      swipeArea="sheet"
      dismissible={!saving}
      backdropColor={SHEET_COLORS.backdrop}
      sheetStyle={styles.sheet}
      handleAreaStyle={styles.handleArea}
    >
      <UpdateWeightContent
        key={openKey}
        {...rest}
        onClose={onClose}
        saving={saving}
        onSavingChange={setSaving}
      />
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
  handleArea: {
    paddingBottom: 28,
  },

  // Day picker
  daysRow: {
    flexDirection: 'row',
    gap: DAY_CHIP_GAP,
  },
  dayChip: {
    width: DAY_CHIP_WIDTH,
    height: 70,
    borderRadius: 20,
    backgroundColor: SHEET_COLORS.chipBg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  dayChipSelected: {
    backgroundColor: SHEET_COLORS.orangePale,
  },
  dayChipDisabled: {
    opacity: 0.4,
  },
  dayLabel: {
    fontSize: 15,
    fontFamily: fonts.semiBold,
    color: SHEET_COLORS.textMain,
  },
  dayNumber: {
    fontSize: 15,
    color: SHEET_COLORS.textMuted,
  },

  // Value
  valueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    marginTop: 36,
    gap: 6,
  },
  valueText: {
    fontSize: 56,
    lineHeight: 68,
    fontFamily: fonts.bold,
    color: SHEET_COLORS.textMain,
  },
  unitText: {
    fontSize: 22,
    color: SHEET_COLORS.textMuted,
  },

  // Ruler
  rulerWrap: {
    marginTop: 16,
    height: 36,
    justifyContent: 'center',
  },
  rulerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tickSlot: {
    width: TICK_WIDTH,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tick: {
    width: 2,
    height: 10,
    borderRadius: 1,
    backgroundColor: SHEET_COLORS.track,
  },
  tickMajor: {
    height: 20,
    backgroundColor: SHEET_COLORS.tickMajor,
  },
  rulerIndicator: {
    position: 'absolute',
    alignSelf: 'center',
    width: 3,
    height: 32,
    borderRadius: 2,
    backgroundColor: SHEET_COLORS.orange,
  },

  // Button
  updateBtn: {
    marginTop: 40,
    height: 48,
    borderRadius: 24,
    backgroundColor: SHEET_COLORS.orange,
    alignItems: 'center',
    justifyContent: 'center',
  },
  updateBtnDisabled: {
    opacity: 0.6,
  },
  updateText: {
    fontSize: 16,
    fontFamily: fonts.semiBold,
    color: colors.surface,
  },
});
