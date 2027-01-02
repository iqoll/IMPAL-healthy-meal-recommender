import React, { Component } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import UserProfile from '@/types/UserProfile';
import PersonalDetails, { PersonalDetailsJSON } from '@/models/PersonalDetails';
import PersonalDetailsSheet from '@/components/PersonalDetailsSheet';
import { FoodPreferences } from '@/models/FoodPreferences';
import FoodPreferencesSheet from '@/components/profile/FoodPreferencesSheet';
import { fetchFoodPreferences, saveFoodPreferences } from '@/services/FoodPreferencesService';
import ProfileHeader from '@/components/profile/ProfileHeader';
import ProfileAvatar from '@/components/profile/ProfileAvatar';
import ProfileMenuItem from '@/components/profile/ProfileMenuItem';
import { apiRequest } from '@/services/api';
import { clearSession, getCurrentUser, updateSessionUser, SessionUser } from '@/services/session';
import { getNotificationsEnabled, setNotificationsEnabled } from '@/services/deviceNotifications';
import { restoreIngredientReminders } from '@/services/ingredients';
import { confirmAction, showError, showMessage } from '@/utils/confirm';

interface ProfileScreenState {
  user: UserProfile;
  personalDetails: PersonalDetails;
  personalDetailsLoaded: boolean;  // false sampai data dari server diterima
  showPersonalDetails: boolean;
  foodPreferences: FoodPreferences;
  foodPreferencesLoaded: boolean;  // false sampai data dari server diterima
  showFoodPreferences: boolean;
}

interface ProfileResponse {
  profile: PersonalDetailsJSON;
  user?: SessionUser;
}

export default class ProfileScreen extends Component<{}, ProfileScreenState> {
  private mounted = false;

  constructor(props: {}) {
    super(props);

    // Sementara data dari server dimuat, tampilkan nama & email dari sesi login
    const sessionUser = getCurrentUser();
    const user = new UserProfile({
      id: String(sessionUser?.id ?? ''),
      name: sessionUser?.nama ?? '',
      email: sessionUser?.email ?? '',
      avatarUri: null,
      notificationsEnabled: true,
    });

    this.state = {
      user,
      personalDetails: new PersonalDetails({
        fullName: user.name,
        email: user.email,
        phoneNumber: '',
        age: null,
        gender: null,
        caloriesGoal: null,
        caloriesGoalAuto: null,
        weightKg: null,
        heightCm: null,
        dietGoal: '',
        activityLevel: null,
      }),
      personalDetailsLoaded: false,
      showPersonalDetails: false,
      foodPreferences: FoodPreferences.empty(),
      foodPreferencesLoaded: false,
      showFoodPreferences: false,
    };
  }

  componentDidMount() {
    this.mounted = true;
    this.loadPersonalDetails();
    this.loadFoodPreferences();
    this.loadNotificationPreference();
  }

  loadNotificationPreference = async () => {
    const enabled = await getNotificationsEnabled();
    if (!this.mounted) return;
    const { user } = this.state;
    user.updateNotifications(enabled);
    this.setState({ user });
  };

  componentWillUnmount() {
    this.mounted = false;
  }

  // true jika data berhasil dimuat
  loadPersonalDetails = async (): Promise<boolean> => {
    try {
      const { profile } = await apiRequest<ProfileResponse>('/api/profile');
      if (this.mounted) {
        this.setState({ personalDetails: PersonalDetails.fromJSON(profile), personalDetailsLoaded: true });
      }
      return true;
    } catch (error) {
      console.warn('[profile] gagal memuat', error);
      return false;
    }
  };

  // true jika data berhasil dimuat
  loadFoodPreferences = async (): Promise<boolean> => {
    try {
      const foodPreferences = await fetchFoodPreferences();
      if (this.mounted) this.setState({ foodPreferences, foodPreferencesLoaded: true });
      return true;
    } catch (error) {
      console.warn('[profile] gagal memuat food preferences', error);
      return false;
    }
  };

  handleBackPress = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)');
    }
  };

  handleEditAvatar = () => {
    showMessage('Edit Foto', 'Fitur ganti foto profil belum tersedia.'); // TODO: expo-image-picker
  };

  // Pop up baru dibuka setelah data dari server ada, supaya isian yang kosong tidak ikut tersimpan
  handlePersonalDetails = async () => {
    if (!this.state.personalDetailsLoaded && !(await this.loadPersonalDetails())) {
      showError('Personal Details', 'Data profil belum bisa dimuat. Pastikan backend aktif, lalu coba lagi.');
      return;
    }
    this.setState({ showPersonalDetails: true });
  };

  handleClosePersonalDetails = () => {
    this.setState({ showPersonalDetails: false });
  };

  // Dipanggil setelah validasi di sheet lolos. Error dilempar lagi agar sheet tetap di mode edit.
  handleSavePersonalDetails = async (updated: PersonalDetails) => {
    try {
      const { profile, user } = await apiRequest<ProfileResponse>('/api/profile', {
        method: 'PUT',
        body: updated.toJSON(),
      });
      if (user) await updateSessionUser(user); // Nama di Home ikut berubah
      this.setState({ personalDetails: PersonalDetails.fromJSON(profile) });
    } catch (error) {
      showError('Gagal menyimpan', error instanceof Error ? error.message : String(error));
      throw error;
    }
  };

  // Sama dengan Personal Details: pop up baru dibuka setelah data dari server ada,
  // supaya pilihan yang belum dimuat tidak tertimpa kosong saat Save
  handleFoodPreferences = async () => {
    if (!this.state.foodPreferencesLoaded && !(await this.loadFoodPreferences())) {
      showError('Food Preferences', 'Data belum bisa dimuat. Pastikan backend aktif, lalu coba lagi.');
      return;
    }
    this.setState({ showFoodPreferences: true });
  };

  handleCloseFoodPreferences = () => {
    this.setState({ showFoodPreferences: false });
  };

  // Error dilempar lagi agar pop up tetap terbuka
  handleSaveFoodPreferences = async (updated: FoodPreferences) => {
    try {
      const saved = await saveFoodPreferences(updated);
      this.setState({ foodPreferences: saved });
    } catch (error) {
      showError('Gagal menyimpan', error instanceof Error ? error.message : String(error));
      throw error;
    }
  };

  // BARU: buka halaman Send Feedback (app/feedback.tsx)
  handleFeedback = () => {
    router.push('/feedback');
  };

  handleToggleNotifications = async (newValue: boolean) => {
    const { user } = this.state;
    user.updateNotifications(newValue);
    this.setState({ user });
    await setNotificationsEnabled(newValue);
    if (newValue) restoreIngredientReminders().catch(() => {});
  };

  // Setelah sesi dihapus, app/_layout.tsx otomatis membuka halaman login
  handleLogout = () => {
    confirmAction({
      title: 'Log out',
      message: 'Log out from your account?',
      confirmText: 'Log out',
      destructive: true,
      onConfirm: () => clearSession(),
    });
  };

  render() {
    const {
      user,
      personalDetails,
      showPersonalDetails,
      foodPreferences,
      showFoodPreferences,
    } = this.state;

    return (
      <View style={styles.screen}>
        <ProfileHeader title="My profile" onBackPress={this.handleBackPress} />

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <ProfileAvatar
            name={personalDetails.fullName}
            email={personalDetails.email}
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

            <ProfileMenuItem
              iconFamily="Ionicons"
              iconName="log-out-outline"
              label="Log out"
              type="link"
              onPress={this.handleLogout}
            />
          </View>
        </ScrollView>

        {/* Pop up Personal Details (Modal, jadi posisinya bebas) */}
        <PersonalDetailsSheet
          visible={showPersonalDetails}
          details={personalDetails}
          onClose={this.handleClosePersonalDetails}
          onSave={this.handleSavePersonalDetails}
        />

        {/* Pop up Food Preferences */}
        <FoodPreferencesSheet
          visible={showFoodPreferences}
          initialValue={foodPreferences}
          onClose={this.handleCloseFoodPreferences}
          onSave={this.handleSaveFoodPreferences}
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
