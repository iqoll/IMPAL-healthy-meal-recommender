// components/health/WaterDrop.tsx
// Ilustrasi tetesan air + label sisa target minum
import { View, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Text } from '@/shared/AppText';
import { colors, fonts, shadows } from '@/styles/global';
import { formatNumber } from '@/utils/format';

interface WaterDropProps {
  remaining: number; // ml
}

const DROP_WIDTH = 130;
const DROP_HEIGHT = 176;

export default function WaterDrop({ remaining }: WaterDropProps) {
  const isDone = remaining <= 0;

  return (
    <View style={styles.container}>
      <View style={styles.dropWrapper}>
        <Svg width={DROP_WIDTH} height={DROP_HEIGHT} viewBox="0 0 120 162">
          {/* Badan tetesan */}
          <Path
            d="M60 2 C52 30 0 72 0 106 C0 138 27 162 60 162 C93 162 120 138 120 106 C120 72 68 30 60 2 Z"
            fill={colors.primary}
          />
          {/* Kilau di sisi kiri */}
          <Path
            d="M22 104 C20 86 32 62 48 42 C51 39 54 41 52 46 C44 64 34 84 30 104 C28 112 23 112 22 104 Z"
            fill="#FFFFFF"
            fillOpacity={0.55}
          />
        </Svg>

        {/* Label sisa, menempel di sisi kanan tetesan */}
        <View style={styles.pill}>
          {isDone ? (
            <Text style={styles.pillValue}>Target reached!</Text>
          ) : (
            <Text style={styles.pillValue}>
              {formatNumber(remaining)}
              <Text style={styles.pillUnit}> ml left</Text>
            </Text>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 8,
  },
  dropWrapper: {
    width: DROP_WIDTH,
    height: DROP_HEIGHT,
  },
  pill: {
    position: 'absolute',
    top: DROP_HEIGHT * 0.42,
    left: DROP_WIDTH * 0.58,
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 14,
    ...shadows.md,
  },
  pillValue: {
    fontSize: 15,
    fontFamily: fonts.semiBold,
    color: '#111111',
  },
  pillUnit: {
    fontSize: 12,
    fontFamily: fonts.regular,
    color: '#111111',
  },
});
