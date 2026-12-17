// components/calendar/CalorieRing.tsx
// Cincin progres kalori (gradasi oranye -> kuning) dengan angka di tengah
import { useId } from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { Text } from '@/shared/AppText';
import { fonts } from '@/styles/global';

interface CalorieRingProps {
  consumed: number;
  goal: number;
  size?: number;
  strokeWidth?: number;
}

export default function CalorieRing({ consumed, goal, size = 124, strokeWidth = 14 }: CalorieRingProps) {
  const gradientId = `ring-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = goal > 0 ? Math.max(0, Math.min(1, consumed / goal)) : 0;

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id={gradientId} x1="15%" y1="5%" x2="95%" y2="85%">
            <Stop offset="0%" stopColor="#E45700" />
            <Stop offset="35%" stopColor="#F98E4D" />
            <Stop offset="71%" stopColor="#FCBF9A" />
            <Stop offset="100%" stopColor="#FFFFC0" />
          </LinearGradient>
        </Defs>

        {/* Track */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#FCE4D6"
          strokeWidth={strokeWidth}
          fill="none"
        />

        {/* Progres, mulai dari atas searah jarum jam */}
        {progress > 0 && (
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={`url(#${gradientId})`}
            strokeWidth={strokeWidth}
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={circumference * (1 - progress)}
            strokeLinecap="round"
            fill="none"
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        )}
      </Svg>

      <View style={styles.center} pointerEvents="none">
        <Text numberOfLines={1} adjustsFontSizeToFit style={styles.value}>
          {Math.round(consumed)}
        </Text>
        <Text numberOfLines={1} style={styles.goal}>
          /{goal} Kcal
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  value: {
    fontSize: 30,
    lineHeight: 36,
    fontFamily: fonts.bold,
    color: '#111111',
  },
  goal: {
    fontSize: 12,
    fontFamily: fonts.regular,
    color: '#8E8E93',
  },
});
