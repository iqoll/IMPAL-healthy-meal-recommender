import React, { Component } from 'react';
import { View, ScrollView, StyleSheet, Alert } from 'react-native';
import { router } from 'expo-router';
import UserProfile from '@/types/UserProfile';
import PersonalDetails from '@/models/PersonalDetails';                    // BARU
import PersonalDetailsSheet from '@/components/PersonalDetailsSheet';      // BARU
import FoodPreferences from '@/models/FoodPreferences';                    // BARU
import FoodPreferencesSheet from '@/components/profile/FoodPreferencesSheet'; // BARU
import ProfileHeader from '@/components/profile/ProfileHeader';
import ProfileAvatar from '@/components/profile/ProfileAvatar';
import ProfileMenuItem from '@/components/profile/ProfileMenuItem';

interface ProfileScreenState {
  user: UserProfile;
  personalDetails: PersonalDetails;     // BARU
  showPersonalDetails: boolean;         // BARU
  foodPreferences: FoodPreferences;     // BARU
  showFoodPreferences: boolean;         // BARU
}

export default class ProfileScreen extends Component<{}, ProfileScreenState> {
  constructor(props: {}) {
    super(props);

    const user = new UserProfile({
      id: '1',
      name: 'Jane Doe',
      email: 'janedoe123@sample.com',
      avatarUri: null,
      notificationsEnabled: true,
    });

    this.state = {
      user,
      // BARU: data awal Personal Details (nanti diganti dari API)
      personalDetails: new PersonalDetails({
        fullName: user.name,
        email: user.email,
        phoneNumber: '+62 8899 0099 1234',
        caloriesGoal: 1500,
        weightKg: 60,
        heightCm: 170,
      }),
      showPersonalDetails: false,       // BARU
      foodPreferences: FoodPreferences.empty(), // BARU: nanti diganti dari API
      showFoodPreferences: false,       // BARU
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

  // BARU: buka pop up, bukan navigasi
  handlePersonalDetails = () => {
    this.setState({ showPersonalDetails: true });
  };

  // BARU
  handleClosePersonalDetails = () => {
    this.setState({ showPersonalDetails: false });
  };

  // BARU: dipanggil setelah validasi di sheet lolos
  handleSavePersonalDetails = async (updated: PersonalDetails) => {
    // TODO: panggil API di sini (kalau gagal, throw error agar sheet tetap mode edit)
    this.setState({ personalDetails: updated });
  };

  handleFoodPreferences = () => {
    // Alert.alert('Food Preferences', 'Navigasi ke halaman Food Preferences');
    this.setState({ showFoodPreferences: true });   // BARU: buka pop up
  };

  // BARU
  handleCloseFoodPreferences = () => {
    this.setState({ showFoodPreferences: false });
  };

  // BARU: dipanggil setelah Save di sheet berhasil
  handleSavedFoodPreferences = (updated: FoodPreferences) => {
    this.setState({ foodPreferences: updated });
  };

  // BARU: buka halaman Send Feedback (app/feedback.tsx)
  handleFeedback = () => {
    router.push('/feedback');
  };

  handleToggleNotifications = (newValue: boolean) => {
    const { user } = this.state;
    user.updateNotifications(newValue);
    this.setState({ user });
  };

  render() {
    const {
      user,
      personalDetails,
      showPersonalDetails,
      foodPreferences,        // BARU
      showFoodPreferences,    // BARU
    } = this.state;

    return (
      <View style={styles.screen}>
        <ProfileHeader title="My profile" onBackPress={this.handleBackPress} />

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <ProfileAvatar
            name={personalDetails.fullName}      // BARU: ikut berubah setelah Save
            email={personalDetails.email}        // BARU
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

            {/* BARU: tombol Feedback */}
            <ProfileMenuItem
              iconFamily="Ionicons"
              iconName="chatbubble-ellipses-outline"
              label="Feedback"
              type="link"
              onPress={this.handleFeedback}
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

        {/* BARU: pop up Personal Details (Modal, jadi posisinya bebas) */}
        <PersonalDetailsSheet
          visible={showPersonalDetails}
          details={personalDetails}
          onClose={this.handleClosePersonalDetails}
          onSave={this.handleSavePersonalDetails}
        />

        {/* BARU: pop up Food Preferences */}
        <FoodPreferencesSheet
          visible={showFoodPreferences}
          initialValue={foodPreferences}
          onClose={this.handleCloseFoodPreferences}
          onSaved={this.handleSavedFoodPreferences}
        />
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