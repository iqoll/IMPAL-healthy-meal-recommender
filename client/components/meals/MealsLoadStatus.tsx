// components/meals/MealsLoadStatus.tsx
// Keterangan saat makanan sedang dimuat, gagal dimuat, atau memang kosong
import { ActivityIndicator, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text } from '@/shared/AppText';
import { colors, fonts } from '@/styles/global';
import { LoadStatus } from '@/contexts/MealsContext';

interface MealsLoadStatusProps {
  status: LoadStatus;
  isEmpty: boolean;
  emptyText?: string; // Tanpa ini, keadaan kosong tidak menampilkan apa pun
  onRetry: () => void;
}

export default function MealsLoadStatus({ status, isEmpty, emptyText, onRetry }: MealsLoadStatusProps) {
  if (status === 'error') {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>Couldn&apos;t load your meals.</Text>
        <TouchableOpacity onPress={onRetry} hitSlop={10} activeOpacity={0.7} accessibilityRole="button">
          <Text style={styles.retry}>Try again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!isEmpty) return null;
  if (status === 'loading') return <ActivityIndicator style={styles.container} color={colors.primary} />;
  return emptyText ? (
    <View style={styles.container}>
      <Text style={styles.text}>{emptyText}</Text>
    </View>
  ) : null;
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginTop: 24,
    gap: 6,
  },
  text: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
  },
  retry: {
    fontSize: 14,
    fontFamily: fonts.semiBold,
    color: colors.primary,
  },
});
