// components/MyTargetCard.tsx
import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { Text } from '@/shared/AppText';
import { fonts, shadows } from '@/styles/global';

interface MacroItem {
  label: string;
  current: number;
  target: number;
  progress?: number;
}

interface MyTargetCardProps {
  calories?: number;
  calorieGoal?: number;
  calorieProgress?: number; // 0 - 1 (opsional, default dihitung dari calories / calorieGoal)
  protein?: MacroItem;
  carbs?: MacroItem;
  fats?: MacroItem;
  onEditGoal?: () => void;
}

const RING_SIZE = 136;
const STROKE_WIDTH = 13;
const RADIUS = (RING_SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function MyTargetCard({
  calories = 550,
  calorieGoal = 2400,
  calorieProgress,
  protein = { label: 'Protein', current: 10, target: 30, progress: 0.46 },
  carbs = { label: 'Carbs', current: 12, target: 250, progress: 0.46 },
  fats = { label: 'Fats', current: 14, target: 16, progress: 0.46 },
  onEditGoal,
}: MyTargetCardProps) {
  const computedCalorieProgress = calorieGoal > 0 ? calories / calorieGoal : 0;
  const rawCalorieProgress = calorieProgress ?? computedCalorieProgress;
  const clampedCalorieProgress = Math.max(0, Math.min(1, rawCalorieProgress));
  const strokeDashoffset = CIRCUMFERENCE * (1 - clampedCalorieProgress);

  const macros = [protein, carbs, fats];

  return (
    <View style={styles.card}>
      {/* Sisi Kiri: Lingkaran Kalori dengan Gradasi 4 Stops (klik untuk edit target) */}
      <TouchableOpacity
        style={styles.ringWrapper}
        onPress={onEditGoal}
        activeOpacity={0.75}
        disabled={!onEditGoal}
        accessibilityRole="button"
        accessibilityLabel="Edit calories and nutrients target"
      >
        <View style={styles.svg} pointerEvents="none">
          <Svg width={RING_SIZE} height={RING_SIZE}>
            <Defs>
              <LinearGradient
                id="calorieArcGradient"
                x1="15%"
                y1="5%"
                x2="95%"
                y2="85%"
              >
                <Stop offset="0%" stopColor="#E45700" />
                <Stop offset="35%" stopColor="#F98E4D" />
                <Stop offset="71%" stopColor="#FCBF9A" />
                <Stop offset="100%" stopColor="#FFFFC0" />
              </LinearGradient>
            </Defs>

            <Circle
              cx={RING_SIZE / 2}
              cy={RING_SIZE / 2}
              r={RADIUS}
              stroke="#F9E8DA"
              strokeWidth={STROKE_WIDTH}
              fill="none"
            />

            {clampedCalorieProgress > 0 && (
              <Circle
                cx={RING_SIZE / 2}
                cy={RING_SIZE / 2}
                r={RADIUS}
                stroke="url(#calorieArcGradient)"
                strokeWidth={STROKE_WIDTH}
                strokeDasharray={`${CIRCUMFERENCE} ${CIRCUMFERENCE}`}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="none"
                transform={`rotate(-90 ${RING_SIZE / 2} ${RING_SIZE / 2})`}
              />
            )}
          </Svg>
        </View>

        <View style={styles.ringCenterContent} pointerEvents="none">
          <Text numberOfLines={1} style={styles.calorieValue}>
            {calories}
          </Text>
          <Text numberOfLines={1} style={styles.calorieGoal}>
            /{calorieGoal} Kcal
          </Text>
        </View>
      </TouchableOpacity>

      {/* Sisi Kanan: Daftar Nutrisi */}
      <View style={styles.macrosColumn}>
        {macros.map((item) => {
          const computedRatio = item.target > 0 ? item.current / item.target : 0;
          const rawRatio = item.progress ?? computedRatio;
          const fillPercent = `${Math.max(0, Math.min(1, rawRatio)) * 100}%` as const;

          return (
            <View key={item.label} style={styles.macroRow}>
              <View style={styles.macroHeader}>
                <Text numberOfLines={1} style={styles.macroLabel}>
                  {item.label}
                </Text>
                <Text numberOfLines={1} style={styles.macroValue}>
                  {item.current}/{item.target} g
                </Text>
              </View>

              <View style={styles.barTrack}>
                <View style={[styles.barFill, { width: fillPercent }]} />
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FBFBFB',
    borderRadius: 24,
    paddingVertical: 18,
    paddingHorizontal: 18,
    gap: 18,
    ...shadows.card,
  },
  ringWrapper: {
    width: RING_SIZE,
    height: RING_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  svg: {
    position: 'absolute',
  },
  ringCenterContent: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  calorieValue: {
    fontSize: 32,
    lineHeight: 36,
    fontFamily: fonts.bold,
    color: '#111111',
  },
  calorieGoal: {
    fontSize: 13,
    lineHeight: 16,
    fontFamily: fonts.regular,
    color: '#8E8E93',
    marginTop: 2,
  },
  macrosColumn: {
    flex: 1,
    justifyContent: 'center',
    gap: 14,
  },
  macroRow: {
    gap: 6,
  },
  macroHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 6,
  },
  macroLabel: {
    fontSize: 15,
    fontFamily: fonts.medium,
    color: '#111111',
  },
  macroValue: {
    fontSize: 13,
    fontFamily: fonts.regular,
    color: '#8E8E93',
  },
  barTrack: {
    height: 7,
    width: '100%',
    backgroundColor: '#F9E8DA',
    borderRadius: 999,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: '#E45700',
    borderRadius: 999,
  },
});