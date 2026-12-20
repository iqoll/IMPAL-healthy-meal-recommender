// utils/confirm.ts
// Dialog konfirmasi (mis. sebelum menghapus). Alert bawaan React Native tidak tampil di web,
// jadi di web memakai window.confirm.
import { Alert, Platform } from 'react-native';

interface ConfirmOptions {
  title: string;
  message: string;
  confirmText: string;
  destructive?: boolean;
  onConfirm: () => void;
}

export function confirmAction({ title, message, confirmText, destructive = false, onConfirm }: ConfirmOptions) {
  if (Platform.OS === 'web') {
    if (window.confirm(message)) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: confirmText, style: destructive ? 'destructive' : 'default', onPress: onConfirm },
  ]);
}

// Pesan singkat (Alert juga tidak tampil di web)
export function showMessage(title: string, message: string) {
  if (Platform.OS === 'web') window.alert(`${title}\n\n${message}`);
  else Alert.alert(title, message);
}

export const showError = showMessage;
