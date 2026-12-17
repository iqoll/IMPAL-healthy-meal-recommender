import { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';

// Sama seperti useKeyboardVisible, tapi mengembalikan tinggi keyboard (0 saat tertutup).
// Dipakai untuk menambah ruang di bawah ScrollView agar input tidak tertutup keyboard.
const SHOW_EVENT = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
const HIDE_EVENT = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

export function useKeyboardHeight() {
  const [height, setHeight] = useState(0);

  useEffect(() => {
    const showSub = Keyboard.addListener(SHOW_EVENT, (e) => setHeight(e.endCoordinates.height));
    const hideSub = Keyboard.addListener(HIDE_EVENT, () => setHeight(0));

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  return height;
}
