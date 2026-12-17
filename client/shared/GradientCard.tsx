// shared/GradientCard.tsx
// Kartu dengan latar gradasi putih -> peach dan border oranye tipis (dipakai di halaman Health & Calendar)
import { ReactNode, useId } from 'react';
import { View, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { shadows } from '@/styles/global';

interface GradientCardProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}

const RADIUS = 28;

export default function GradientCard({ children, style }: GradientCardProps) {
  // id gradasi unik per kartu (useId berisi ":" yang tidak valid untuk url(#id))
  const gradientId = `card-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

  return (
    <View style={[styles.card, style]}>
      <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
        <Defs>
          <LinearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#FFFFFF" />
            <Stop offset="100%" stopColor="#FDE6D8" />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" rx={RADIUS} ry={RADIUS} fill={`url(#${gradientId})`} />
      </Svg>

      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: RADIUS,
    borderWidth: 1.5,
    borderColor: '#FAD3BD',
    padding: 20,
    ...shadows.card,
  },
});
