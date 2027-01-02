// app/notification.tsx
// Halaman Notification, dibuka dari tombol lonceng di MainHeader.
// Menampilkan pengingat minum air, rekomendasi makan, bahan hampir kedaluwarsa,
// dan pengingat lainnya yang dikelompokkan berdasarkan hari (Today, Yesterday, dst.).
import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import ProfileHeader from '@/components/profile/ProfileHeader';
import NotificationFilter, { NotificationCategory } from '@/components/notification/NotificationFilter';
import NotificationCard from '@/components/notification/NotificationCard';
import NotificationItem from '@/models/NotificationItem';
import { fetchNotifications, markNotificationRead } from '@/services/notifications';
import { syncContextualDeviceNotifications } from '@/services/deviceNotifications';
import { Text } from '@/shared/AppText';
import { colors, fonts } from '@/styles/global';

const EMPTY_TEXT: Record<NotificationCategory, string> = {
  all: 'No notifications yet',
  meals: 'No meals notifications yet',
  water: 'No water notifications yet',
  reminders: 'No reminders yet',
};

export default function NotificationScreen() {
  const [category, setCategory] = useState<NotificationCategory>('all');
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadNotifications = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);

    try {
      const { notifications, unreadCount } = await fetchNotifications('all');
      setItems(notifications);
      syncContextualDeviceNotifications(notifications, unreadCount).catch(() => {});
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load notifications');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadNotifications(false);
    }, [loadNotifications]),
  );

  const handleBackPress = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  const handlePressCard = async (item: NotificationItem) => {
    if (item.isRead) return;

    // Optimistis langsung hilangkan titik oranye agar responsif
    setItems((prev) => prev.map((n) => (n.id === item.id ? n.markAsRead() : n)));
    try {
      const { notification } = await markNotificationRead(item.id);
      setItems((prev) => prev.map((n) => (n.id === item.id ? notification : n)));
    } catch {
      // Jika gagal di server, kembalikan status sebelumnya
      setItems((prev) => prev.map((n) => (n.id === item.id ? item : n)));
    }
  };

  const sections = useMemo(() => {
    const filtered = NotificationItem.filterByCategory(items, category);
    return NotificationItem.groupByDate(filtered);
  }, [items, category]);

  return (
    <View style={styles.screen}>
      <ProfileHeader title="Notification" onBackPress={handleBackPress} />

      <View style={styles.filter}>
        <NotificationFilter selected={category} onSelect={setCategory} />
      </View>

      {loading && items.length === 0 ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="small" color={colors.primary} />
        </View>
      ) : error && items.length === 0 ? (
        <View style={styles.centerState}>
          <Ionicons name="cloud-offline-outline" size={32} color="#C4C4C4" />
          <Text style={styles.emptyText}>{error}</Text>
          <Pressable
            onPress={() => loadNotifications(false)}
            style={styles.retryButton}
            accessibilityRole="button"
          >
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      ) : sections.length === 0 ? (
        <ScrollView
          contentContainerStyle={styles.centerState}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadNotifications(true)}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          }
        >
          <Ionicons name="notifications-off-outline" size={32} color="#C4C4C4" />
          <Text style={styles.emptyText}>{EMPTY_TEXT[category]}</Text>
        </ScrollView>
      ) : (
        <ScrollView
          style={styles.list}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadNotifications(true)}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          }
        >
          {sections.map((section) => (
            <View key={section.title} style={styles.section}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              {section.items.map((item) => (
                <NotificationCard key={item.id} item={item} onPress={handlePressCard} />
              ))}
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  filter: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 6,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  section: {
    marginTop: 12,
  },
  sectionTitle: {
    fontFamily: fonts.regular,
    fontSize: 13.5,
    color: '#8E8E93',
    marginBottom: 10,
    marginLeft: 2,
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 32,
    paddingBottom: 80,
  },
  emptyText: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: '#9A9A9A',
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 4,
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: colors.primary,
  },
  retryText: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: '#FFFFFF',
  },
});
