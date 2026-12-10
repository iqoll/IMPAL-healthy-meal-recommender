// components/GreetingSection.tsx
import { View, StyleSheet } from 'react-native';
import { Text } from '@/shared/AppText';
import { fonts } from '@/styles/global';

interface GreetingSectionProps {
  dateText?: string;
  userName?: string;
  subtitleLine1?: string;
  subtitleLine2?: string;
}

const currentDate = new Date()
  .toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  })
  .toUpperCase();

export default function GreetingSection({
  dateText = currentDate,
  userName = 'Jane Doe',
  subtitleLine1 = 'Ready to make healthier choices today?',
  subtitleLine2 = "Let's make today a healthier day!",
}: GreetingSectionProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.helloText}>Hello,</Text>

      <View style={styles.nameRow}>
        <Text style={styles.nameText}>{userName}!</Text>
        <Text style={styles.waveEmoji}>👋</Text>
      </View>

      <View style={styles.subtitleContainer}>
        <Text style={styles.subtitleText}>{subtitleLine1}</Text>
        <Text style={styles.subtitleText}>{subtitleLine2}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 12,
  },
  helloText: {
    fontFamily: fonts.regular,
    fontSize: 28,
    lineHeight: 34,
    color: '#8E8E93',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
    marginBottom: 10,
  },
  nameText: {
    fontFamily: fonts.bold,
    fontSize: 30,
    lineHeight: 36,
    color: '#111111',
  },
  waveEmoji: {
    fontSize: 26,
    lineHeight: 32,
  },
  subtitleContainer: {
    gap: 2,
  },
  subtitleText: {
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 22,
    color: '#6E6E73',
  },
});