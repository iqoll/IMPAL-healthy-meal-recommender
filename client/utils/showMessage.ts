import { Alert, Platform } from 'react-native';

// Alert bawaan React Native tidak tampil di web, jadi di web dipakai window.alert
export function showMessage(title: string, message: string) {
  if (Platform.OS === 'web') window.alert(`${title}\n${message}`);
  else Alert.alert(title, message);
}

// Tampilkan pesan dari error yang dilempar oleh services
export const showError = (title: string, error: unknown) =>
  showMessage(title, error instanceof Error ? error.message : String(error));
