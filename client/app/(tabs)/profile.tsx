import React, { Component } from 'react';
import { View, ScrollView, StyleSheet, Alert } from 'react-native';
import { router } from 'expo-router';
import UserProfile from '../../types/UserProfile';
import ProfileHeader from '../../components/profile/ProfileHeader';
import ProfileAvatar from '../../components/profile/ProfileAvatar';
import ProfileMenuItem from '../../components/profile/ProfileMenuItem';

interface ProfileScreenState {
  user: UserProfile;
}

export default class ProfileScreen extends Component<{}, ProfileScreenState> {
  constructor(props: {}) {
    super(props);

    this.state = {
      user: new UserProfile({
        id: '1',
        name: 'Jane Doe',
        email: 'janedoe123@sample.com',
        avatarUri: null,
        notificationsEnabled: true,
      }),
    };
  }

  handleBackPress = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)');
    }
  };

  handleEditAvatar = () => {
    Alert.alert('Edit Foto', 'Hubungkan dengan expo-image-picker di sini.');
  };

  handlePersonalDetails = () => {
    Alert.alert('Personal Details', 'Navigasi ke halaman Personal Details');
  };

  handleFoodPreferences = () => {
    Alert.alert('Food Preferences', 'Navigasi ke halaman Food Preferences');
  };

  handleToggleNotifications = (newValue: boolean) => {
    const { user } = this.state;
    user.updateNotifications(newValue);
    this.setState({ user });
  };

  render() {
    const { user } = this.state;

    return (
      <View style={styles.screen}>
        <ProfileHeader title="My profile" onBackPress={this.handleBackPress} />

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <ProfileAvatar
            name={user.name}
            email={user.email}
            avatarUri={user.avatarUri}
            onEditAvatar={this.handleEditAvatar}
          />

          <View style={styles.menuList}>
            <ProfileMenuItem
              iconFamily="Ionicons"
              iconName="person-circle-outline"
              label="Personal Details"
              type="link"
              onPress={this.handlePersonalDetails}
            />

            <ProfileMenuItem
              iconFamily="MaterialCommunityIcons"
              iconName="bowl-outline"
              label="Food Preferences"
              type="link"
              onPress={this.handleFoodPreferences}
            />

            <ProfileMenuItem
              iconFamily="Ionicons"
              iconName="notifications-outline"
              label="Notifications"
              type="switch"
              switchValue={user.notificationsEnabled}
              onToggleSwitch={this.handleToggleNotifications}
            />
          </View>
        </ScrollView>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    paddingBottom: 32,
  },
  menuList: {
    paddingHorizontal: 20,
    marginTop: 4,
  },
});