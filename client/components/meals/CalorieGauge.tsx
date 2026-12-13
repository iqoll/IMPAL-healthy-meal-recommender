// components/meals/CalorieGauge.tsx
// Gauge setengah lingkaran: sisa kalori hari ini + target kalori harian
import { View, StyleSheet, useWindowDimensions } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { Text } from '@/shared/AppText';
import { fonts } from '@/styles/global';
import { SCREEN_PADDING } from '@/constants/layout';
import CalorieGoalPill from './CalorieGoalPill';

interface CalorieGaugeProps {
  consumed: number;   // Kcal yang sudah dimakan
  goal: number;       // Target Kcal harian
  onEditGoal?: () => void;
}

const MAX_SIZE = 320;
const STROKE_WIDTH = 22;

// 1850 -> "1.850"
const formatNumber = (value: number) =>
  Math.round(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

export default function CalorieGauge({ consumed, goal, onEditGoal }: CalorieGaugeProps) {
  const { width: screenWidth } = useWindowDimensions();
  const size = Math.min(screenWidth - SCREEN_PADDING * 2, MAX_SIZE);

  const radius = (size - STROKE_WIDTH) / 2;
  const cx = size / 2;
  const cy = radius + STROKE_WIDTH / 2;
  const height = cy + STROKE_WIDTH / 2;
  const arcLength = Math.PI * radius;

  const progress = goal > 0 ? Math.max(0, Math.min(1, consumed / goal)) : 0;
  const remaining = goal - consumed;
  const isOver = remaining < 0;

  // Busur dari kiri ke kanan melewati atas
  const arcPath = `M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`;

  return (
    <View style={styles.container}>
      <View style={{ width: size, height }}>
        <Svg width={size} height={height}>
          <Defs>
            {/* Gradasi dari ujung bawah (kuning pucat) ke arah atas (oranye) */}
            <LinearGradient
              id="gaugeGradient"
              gradientUnits="userSpaceOnUse"
              x1={cx - radius}
              y1={cy}
              x2={cx - radius * 0.5}
              y2={cy - radius * 0.85}
            >
              <Stop offset="0%" stopColor="#FFFFC0" />
              <Stop offset="45%" stopColor="#F98E4D" />
              <Stop offset="100%" stopColor="#E45700" />
            </LinearGradient>
          </Defs>

          {/* Track */}
          <Path
            d={arcPath}
            stroke="#FCE4D6"
            strokeWidth={STROKE_WIDTH}
            strokeLinecap="round"
            fill="none"
          />

          {/* Progress */}
          {progress > 0 && (
            <Path
              d={arcPath}
              stroke="url(#gaugeGradient)"
              strokeWidth={STROKE_WIDTH}
              strokeLinecap="round"
              strokeDasharray={`${arcLength} ${arcLength}`}
              strokeDashoffset={arcLength * (1 - progress)}
              fill="none"
            />
          )}
        </Svg>

        <View style={styles.centerContent} pointerEvents="none">
          <Text numberOfLines={1} adjustsFontSizeToFit style={styles.value}>
            {formatNumber(Math.abs(remaining))}
          </Text>
          <Text style={styles.label}>{isOver ? 'KCAL OVER' : 'KCAL LEFT'}</Text>
        </View>
      </View>

      <CalorieGoalPill goal={goal} onPress={onEditGoal} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginTop: 24,
    gap: 16,
  },
  centerContent: {
    position: 'absolute',
    left: STROKE_WIDTH * 2,
    right: STROKE_WIDTH * 2,
    bottom: 0,
    alignItems: 'center',
  },
  value: {
    fontSize: 56,
    lineHeight: 64,
    fontFamily: fonts.bold,
    color: '#111111',
    letterSpacing: -1,
  },
  label: {
    fontSize: 16,
    fontFamily: fonts.regular,
    color: '#3A3A3C',
    marginTop: -2,
  },
});
