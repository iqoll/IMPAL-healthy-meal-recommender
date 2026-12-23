// app/notification.tsx
// Halaman Notification, dibuka dari tombol lonceng di MainHeader.
// Belum ada data notifikasi dari server, jadi daftar masih kosong.
import React, { Component } from 'react';
import { View, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import ProfileHeader from '@/components/profile/ProfileHeader';
import NotificationFilter, { NotificationCategory } from '@/components/notification/NotificationFilter';
import { Text } from '@/shared/AppText';
import { fonts } from '@/styles/global';

interface NotificationScreenState {
  category: NotificationCategory;
}

const EMPTY_TEXT: Record<NotificationCategory, string> = {
  all: 'No notifications yet',
  meals: 'No meals notifications yet',
  health: 'No health notifications yet',
};

export default class NotificationScreen extends Component<object, NotificationScreenState> {
  state: NotificationScreenState = { category: 'all' };

  handleBackPress = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  handleSelectCategory = (category: NotificationCategory) => {
    this.setState({ category });
  };

  render() {
    const { category } = this.state;

    return (
      <View style={styles.screen}>
        <ProfileHeader title="Notification" onBackPress={this.handleBackPress} />

        <View style={styles.filter}>
          <NotificationFilter selected={category} onSelect={this.handleSelectCategory} />
        </View>

        <View style={styles.empty}>
          <Ionicons name="notifications-off-outline" size={32} color="#C4C4C4" />
          <Text style={styles.emptyText}>{EMPTY_TEXT[category]}</Text>
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  filter: {
    paddingHorizontal: 28,
    paddingTop: 22,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingBottom: 80,
  },
  emptyText: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: '#9A9A9A',
  },
});
