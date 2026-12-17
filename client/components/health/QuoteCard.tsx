// components/health/QuoteCard.tsx
import { View, StyleSheet } from 'react-native';
import { Text } from '@/shared/AppText';
import { colors, fonts } from '@/styles/global';
import { Quote } from '@/constants/quotes';
import GradientCard from '@/shared/GradientCard';

interface QuoteCardProps {
  quote: Quote;
  title?: string;
}

export default function QuoteCard({ quote, title = 'Quote of the day' }: QuoteCardProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>

      <GradientCard style={styles.card}>
        {/* Tanda kutip besar dekoratif di kanan bawah */}
        <Text style={styles.quoteMark} pointerEvents="none" accessible={false}>
          “
        </Text>

        <Text style={styles.quoteText}>“{quote.text}”</Text>
        <Text style={styles.author}>-{quote.author}</Text>
      </GradientCard>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 8,
  },
  title: {
    fontSize: 16,
    fontFamily: fonts.regular,
    color: '#8E8E93',
    marginBottom: 12,
  },
  card: {
    paddingVertical: 18,
    overflow: 'hidden',
  },
  quoteMark: {
    position: 'absolute',
    right: 14,
    bottom: -44,
    fontSize: 110,
    lineHeight: 130,
    fontFamily: fonts.extraBold,
    color: '#FBD5C0',
  },
  quoteText: {
    fontSize: 17,
    lineHeight: 23,
    fontFamily: fonts.semiBold,
    color: '#111111',
    paddingRight: 24,
  },
  author: {
    fontSize: 14,
    fontFamily: fonts.regular,
    color: colors.primary,
    marginTop: 10,
  },
});
