// components/notification/NotificationCard.tsx
// Kartu satu item notifikasi sesuai desain: ikon bulat oranye di kiri,
// judul + pesan + waktu relatif di tengah, dan titik oranye belum dibaca di kanan.
import { ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/shared/AppText';
import NotificationItem, { NotificationIconType } from '@/models/NotificationItem';
import { colors, fonts } from '@/styles/global';

type IoniconsName = ComponentProps<typeof Ionicons>['name'];

const ICON_BY_TYPE: Record<NotificationIconType, IoniconsName> = {
  water: 'water-outline',
  meal: 'restaurant-outline',
  expiry: 'time-outline',
  reminder: 'notifications-outline',
};

interface NotificationCardProps {
  item: NotificationItem;
  onPress: (item: NotificationItem) => void;
  now?: Date;
}

export default function NotificationCard({ item, onPress, now }: NotificationCardProps) {
  const iconName = ICON_BY_TYPE[item.iconType] ?? 'notifications-outline';

  return (
    <Pressable
      onPress={() => onPress(item)}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      accessibilityRole="button"
      accessibilityLabel={`${item.title}. ${item.message}`}
      testID={`notification-card-${item.id}`}
    >
      <View style={styles.iconCircle}>
        <Ionicons name={iconName} size={22} color="#FFFFFF" />
      </View>

      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={styles.message} numberOfLines={3}>
          {item.message}
        </Text>
        <Text style={styles.time}>{item.relativeTime(now)}</Text>
      </View>

      <View
        style={[styles.unreadDot, item.isRead && styles.unreadDotHidden]}
        testID={item.isRead ? undefined : `notification-unread-${item.id}`}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAFAFA',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  cardPressed: {
    backgroundColor: '#F3F3F3',
  },
  iconCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  content: {
    flex: 1,
    paddingRight: 10,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 15,
    lineHeight: 20,
    color: '#111111',
    marginBottom: 3,
  },
  message: {
    fontFamily: fonts.regular,
    fontSize: 12.5,
    lineHeight: 17,
    color: '#8E8E93',
  },
  time: {
    fontFamily: fonts.regular,
    fontSize: 11,
    lineHeight: 15,
    color: '#9A9A9A',
    marginTop: 5,
  },
  unreadDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: colors.primary,
    marginLeft: 4,
  },
  unreadDotHidden: {
    opacity: 0,
  },
});
