import React, { Component } from 'react';
import {
  Animated,
  Dimensions,
  Modal,
  NativeScrollEvent,
  NativeSyntheticEvent,
  PanResponder,
  PanResponderInstance,
  Pressable,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text as AppText } from '@/shared/AppText';
import WeightEntry from '@/models/WeightEntry';
import WeekRange from '@/models/WeekRange';
import { showError } from '@/utils/confirm';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const COLORS = {
  orange: '#F76300',
  orangePale: '#FFE5D6',
  chipBg: '#F7F7F7',
  textMain: '#000000',
  textMuted: '#9A9A9A',
  track: '#EBEBEB',
  backdrop: '#000000',
};

// Ruler (geser kiri-kanan untuk ubah berat)
const TICK_WIDTH = 10;                       // jarak antar 0.1 kg
const TOTAL_TICKS =
  Math.round((WeightEntry.MAX_KG - WeightEntry.MIN_KG) / WeightEntry.STEP_KG) + 1;
const RULER_WIDTH = SCREEN_WIDTH - 40;       // lebar area ruler (padding sheet 20 kiri-kanan)
const RULER_SIDE_SPACER = RULER_WIDTH / 2;

// Swipe down
const DISMISS_DISTANCE = 110;
const DISMISS_VELOCITY = 0.8;

interface UpdateWeightSheetProps {
  visible: boolean;
  initialWeightKg: number;
  /** Berat yang sudah tercatat di tanggal itu (jika ada), ditampilkan saat tanggal dipilih. */
  weightForDate?: (date: Date) => number | undefined;
  /** Dipanggil setelah sheet selesai animasi tutup (parent set visible=false). */
  onClose: () => void;
  /** Dipanggil saat tombol Update ditekan. Throw error kalau gagal -> sheet tetap terbuka. */
  onSaved: (entry: WeightEntry) => void | Promise<void>;
}

interface UpdateWeightSheetState {
  week: WeekRange;
  selectedDate: Date;
  weightKg: number;
  saving: boolean;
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

export default class UpdateWeightSheet extends Component<
  UpdateWeightSheetProps,
  UpdateWeightSheetState
> {
  private translateY = new Animated.Value(SCREEN_HEIGHT);
  private panResponder: PanResponderInstance;
  private rulerRef = React.createRef<React.ElementRef<typeof ScrollView>>();

  constructor(props: UpdateWeightSheetProps) {
    super(props);
    this.state = this.buildInitialState();

    // Drag hanya aktif di area atas sheet (handle + day picker),
    // supaya tidak bentrok dengan scroll horizontal ruler.
    this.panResponder = PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, g) =>
        Math.abs(g.dy) > 6 && Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderMove: (_, g) => {
        if (g.dy > 0) this.translateY.setValue(g.dy);
      },
      onPanResponderRelease: (_, g) => {
        if (g.dy > DISMISS_DISTANCE || g.vy > DISMISS_VELOCITY) {
          this.animateClose();
        } else {
          this.animateOpen();
        }
      },
      onPanResponderTerminate: () => this.animateOpen(),
    });
  }

  // ---------- lifecycle ----------

  componentDidUpdate(prev: UpdateWeightSheetProps) {
    if (this.props.visible && !prev.visible) {
      this.setState(this.buildInitialState(), () => this.animateOpen());
    }
  }

  // ---------- state helpers ----------

  private buildInitialState(): UpdateWeightSheetState {
    const today = WeekRange.startOfDay(new Date());
    // Kalau hari ini weekend dan DAYS_SHOWN = 5, pilih Jumat minggu ini.
    const week = new WeekRange(today);
    const shown = week.days;
    const selectedDate = shown.some((d) => WeekRange.isSameDay(d, today))
      ? today
      : shown[shown.length - 1];

    const recorded = this.props?.weightForDate?.(selectedDate);
    return {
      week,
      selectedDate,
      weightKg: WeightEntry.normalize(recorded ?? this.props?.initialWeightKg ?? 60),
      saving: false,
    };
  }

  // ---------- animation ----------

  private animateOpen = () => {
    Animated.spring(this.translateY, {
      toValue: 0,
      useNativeDriver: true,
      bounciness: 0,
      speed: 16,
    }).start();
  };

  private animateClose = () => {
    Animated.timing(this.translateY, {
      toValue: SCREEN_HEIGHT,
      duration: 220,
      useNativeDriver: true,
    }).start(() => this.props.onClose());
  };

  private handleRequestClose = () => {
    if (!this.state.saving) this.animateClose();
  };

  // ---------- handlers ----------

  private handlePrevWeek = () => {
    const week = this.state.week.previous();
    this.setState({ week });
    this.handleSelectDate(week.days[0]);
  };

  private handleNextWeek = () => {
    const { week } = this.state;
    if (!week.hasNext) return;
    const next = week.next();
    const firstSelectable = next.days.find((d) => !WeekRange.isFuture(d)) ?? next.days[0];
    this.setState({ week: next });
    this.handleSelectDate(firstSelectable);
  };

  private handleSelectDate = (date: Date) => {
    if (WeekRange.isFuture(date)) return;
    const recorded = this.props.weightForDate?.(date);
    if (recorded === undefined) {
      this.setState({ selectedDate: date });
      return;
    }
    // Tanggal ini sudah punya catatan: tampilkan beratnya
    this.setState({ selectedDate: date, weightKg: WeightEntry.normalize(recorded) }, () =>
      this.scrollRulerToWeight(true),
    );
  };

  private scrollRulerToWeight(animated: boolean) {
    const index = Math.round(
      (this.state.weightKg - WeightEntry.MIN_KG) / WeightEntry.STEP_KG,
    );
    this.rulerRef.current?.scrollTo({ x: index * TICK_WIDTH, animated });
  }

  private handleRulerLayout = () => this.scrollRulerToWeight(false);

  private handleRulerScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / TICK_WIDTH);
    const weightKg = WeightEntry.normalize(
      WeightEntry.MIN_KG + index * WeightEntry.STEP_KG,
    );
    if (weightKg !== this.state.weightKg) this.setState({ weightKg });
  };

  private handleUpdate = async () => {
    if (this.state.saving) return;
    const { selectedDate, weightKg } = this.state;
    const entry = new WeightEntry({ date: selectedDate, weightKg });

    this.setState({ saving: true });
    try {
      await this.props.onSaved(entry);
      this.setState({ saving: false }, this.animateClose);
    } catch (error) {
      this.setState({ saving: false });
      showError(
        'Gagal menyimpan',
        error instanceof Error ? error.message : 'Berat badan belum tersimpan. Coba lagi ya.',
      );
    }
  };

  // ---------- render ----------

  private renderDayChip = (date: Date) => {
    const { selectedDate } = this.state;
    const selected = WeekRange.isSameDay(date, selectedDate);
    const disabled = WeekRange.isFuture(date);

    return (
      <TouchableOpacity
        key={date.toISOString()}
        activeOpacity={0.7}
        disabled={disabled}
        onPress={() => this.handleSelectDate(date)}
        style={[styles.dayChip, selected && styles.dayChipSelected, disabled && styles.dayChipDisabled]}
      >
        <AppText style={[styles.dayLabel, selected && styles.dayLabelSelected]}>
          {WeekRange.labelOf(date)}
        </AppText>
        <AppText style={[styles.dayNumber, selected && styles.dayNumberSelected]}>
          {date.getDate()}
        </AppText>
      </TouchableOpacity>
    );
  };

  render() {
    const { visible } = this.props;
    const { week, weightKg, saving } = this.state;

    const backdropOpacity = this.translateY.interpolate({
      inputRange: [0, SCREEN_HEIGHT],
      outputRange: [0.45, 0],
      extrapolate: 'clamp',
    });

    return (
      <Modal
        visible={visible}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={this.handleRequestClose}
      >
        <View style={styles.root}>
          <Animated.View
            style={[styles.backdrop, { opacity: backdropOpacity }]}
            pointerEvents="none"
          />
          <Pressable style={StyleSheet.absoluteFill} onPress={this.handleRequestClose} />

          <Animated.View style={[styles.sheet, { transform: [{ translateY: this.translateY }] }]}>
            {/* Area yang bisa di-swipe ke bawah */}
            <View {...this.panResponder.panHandlers}>
              <View style={styles.handleWrap}>
                <View style={styles.handle} />
              </View>

              <View style={styles.weekRow}>
                <TouchableOpacity onPress={this.handlePrevWeek} hitSlop={12} style={styles.arrowBtn}>
                  <Ionicons name="chevron-back" size={22} color={COLORS.textMain} />
                </TouchableOpacity>

                <View style={styles.daysRow}>{week.days.map(this.renderDayChip)}</View>

                <TouchableOpacity
                  onPress={this.handleNextWeek}
                  disabled={!week.hasNext}
                  hitSlop={12}
                  style={[styles.arrowBtn, !week.hasNext && styles.arrowDisabled]}
                >
                  <Ionicons name="chevron-forward" size={22} color={COLORS.textMain} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Nilai berat */}
            <View style={styles.valueRow}>
              <AppText style={styles.valueText}>{weightKg.toFixed(1)}</AppText>
              <AppText style={styles.unitText}>kg</AppText>
            </View>

            {/* Ruler: geser untuk ubah berat */}
            <View style={styles.rulerWrap}>
              <ScrollView
                ref={this.rulerRef}
                horizontal
                showsHorizontalScrollIndicator={false}
                snapToInterval={TICK_WIDTH}
                decelerationRate="fast"
                scrollEventThrottle={16}
                onLayout={this.handleRulerLayout}
                onScroll={this.handleRulerScroll}
                contentContainerStyle={{ paddingHorizontal: RULER_SIDE_SPACER - TICK_WIDTH / 2 }}
              >
                <Ruler />
              </ScrollView>
              <View style={styles.rulerIndicator} pointerEvents="none" />
            </View>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={this.handleUpdate}
              disabled={saving}
              style={[styles.updateBtn, saving && styles.updateBtnDisabled]}
            >
              <AppText style={styles.updateText}>{saving ? 'Saving...' : 'Update'}</AppText>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </Modal>
    );
  }
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: COLORS.backdrop,
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  handleWrap: {
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 28,
  },
  handle: {
    width: 80,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#D9D9D9',
  },

  // Day picker
  weekRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  arrowBtn: {
    width: 24,
    alignItems: 'center',
  },
  arrowDisabled: {
    opacity: 0.25,
  },
  daysRow: {
    flexDirection: 'row',
    gap: 8,
  },
  dayChip: {
    width: 54,
    height: 70,
    borderRadius: 20,
    backgroundColor: COLORS.chipBg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  dayChipSelected: {
    backgroundColor: COLORS.orangePale,
  },
  dayChipDisabled: {
    opacity: 0.4,
  },
  dayLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textMain,
  },
  dayLabelSelected: {
    color: COLORS.textMain,
  },
  dayNumber: {
    fontSize: 15,
    color: COLORS.textMuted,
  },
  dayNumberSelected: {
    color: COLORS.textMuted,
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
    fontWeight: '700',
    color: COLORS.textMain,
  },
  unitText: {
    fontSize: 22,
    color: COLORS.textMuted,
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
    backgroundColor: COLORS.track,
  },
  tickMajor: {
    height: 20,
    backgroundColor: '#CFCFCF',
  },
  rulerIndicator: {
    position: 'absolute',
    alignSelf: 'center',
    width: 3,
    height: 32,
    borderRadius: 2,
    backgroundColor: COLORS.orange,
  },

  // Button
  updateBtn: {
    marginTop: 40,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.orange,
    alignItems: 'center',
    justifyContent: 'center',
  },
  updateBtnDisabled: {
    opacity: 0.6,
  },
  updateText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});