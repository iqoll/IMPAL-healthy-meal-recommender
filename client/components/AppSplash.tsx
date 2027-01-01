import { Image, StyleSheet, useWindowDimensions, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';

// Ukuran logo pada desain (frame 390 x 844)
const LOGO_WIDTH_RATIO = 252 / 390;
const LOGO_ASPECT_RATIO = 252 / 51;
const LOGO_OFFSET_RATIO = 50 / 844; // logo sedikit di atas tengah layar

// Lama splash screen ditampilkan (milidetik)
export const SPLASH_DURATION = 1500;

type Props = {
  onLayout?: () => void;
};

export default function AppSplash({ onLayout }: Props) {
  const { width, height } = useWindowDimensions();
  const logoWidth = width * LOGO_WIDTH_RATIO;

  return (
    <View style={styles.container} onLayout={onLayout}>
      <StatusBar style="dark" />
      <Image
        source={require('@/assets/images/MASEH.png')}
        style={{
          width: logoWidth,
          height: logoWidth / LOGO_ASPECT_RATIO,
          transform: [{ translateY: -height * LOGO_OFFSET_RATIO }],
        }}
        resizeMode="contain"
        fadeDuration={0}
        accessibilityLabel="MASEH"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
});