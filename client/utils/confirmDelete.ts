import { Alert, Platform } from 'react-native';

// Dialog konfirmasi sebelum menghapus data.
// Alert bawaan React Native tidak tampil di web, jadi di web dipakai window.confirm.
export function confirmDelete(title: string, message: string, onConfirm: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm(message)) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: onConfirm },
  ]);
}
