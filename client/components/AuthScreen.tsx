// components/AuthScreen.tsx
// Kerangka halaman Verify Email, Forgot Password, dan Reset Password:
// logo, ikon, judul, subjudul, isi, lalu footer (tombol dan link) di bawah.
// Juga berisi bagian yang dipakai bersama: kotak pesan, tombol utama, dan baris kirim ulang kode.
import type { ComponentProps, ReactNode } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, shadows } from '@/styles/global';
import { Text } from '@/shared/AppText';
import { mmss } from '@/hooks/useOtpTimer';

type NamaIkon = ComponentProps<typeof Ionicons>['name'];

interface AuthScreenProps {
  icon: NamaIkon;
  title: string;
  subtitle: ReactNode;
  children?: ReactNode;
  footer: ReactNode;
}

export default function AuthScreen({ icon, title, subtitle, children, footer }: AuthScreenProps) {
  const insets = useSafeAreaInsets();
  return (
    // 'padding' di kedua platform, sama seperti layar Login (Android edge-to-edge)
    <KeyboardAvoidingView style={styles.container} behavior="padding">
      <ScrollView
        contentContainerStyle={[
          styles.scrollContainer,
          { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View>
          <View style={styles.logoContainer}>
            <Image source={require('@/assets/images/MASEH.png')} style={styles.logoImage} resizeMode="contain" />
          </View>
          <View style={styles.iconCircle}>
            <Ionicons name={icon} size={30} color={colors.primary} />
          </View>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
          {children}
        </View>

        <View style={styles.footer}>{footer}</View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

/** Kotak pesan di bawah isian: error (merah) didahulukan, lalu info (hijau) */
export function AuthMessage({ error, info }: { error?: string; info?: string }) {
  if (error) {
    return (
      <View style={[styles.messageBox, styles.errorBox]}>
        <Ionicons name="alert-circle" size={18} color={colors.alert} />
        <Text style={[styles.messageText, styles.errorText]}>{error}</Text>
      </View>
    );
  }
  if (info) {
    return (
      <View style={[styles.messageBox, styles.infoBox]}>
        <Ionicons name="information-circle" size={18} color="#15803D" />
        <Text style={[styles.messageText, styles.infoText]}>{info}</Text>
      </View>
    );
  }
  return null;
}

interface AuthButtonProps {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
}

/** Tombol utama. Saat loading menampilkan spinner dan tidak bisa ditekan. */
export function AuthButton({ label, onPress, loading = false, disabled = false }: AuthButtonProps) {
  const mati = disabled || loading;
  return (
    <TouchableOpacity
      style={[styles.button, mati && styles.buttonDisabled]}
      onPress={onPress}
      disabled={mati}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: mati, busy: loading }}
    >
      {loading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.buttonText}>{label}</Text>}
    </TouchableOpacity>
  );
}

/** "Didn't get the code? Resend in 0:59" atau tombol "Resend Code" */
export function ResendRow({ sisaJeda, sending, onResend }: { sisaJeda: number; sending: boolean; onResend: () => void }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowText}>{"Didn't get the code? "}</Text>
      {sisaJeda > 0 ? (
        <Text style={styles.rowMuted}>Resend in {mmss(sisaJeda)}</Text>
      ) : (
        <TouchableOpacity onPress={onResend} disabled={sending} activeOpacity={0.7}>
          <Text style={styles.rowAction}>{sending ? 'Sending…' : 'Resend Code'}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

/** Link teks di tengah, mis. "Back to Log In" */
export function AuthLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.linkRow} onPress={onPress} activeOpacity={0.7}>
      <Text style={styles.rowAction}>{label}</Text>
    </TouchableOpacity>
  );
}

/** Teks "Code expires in 9:58" / "Code expired. …" di bawah kotak kode */
export function CodeTimer({ sisaBerlaku }: { sisaBerlaku: number }) {
  const kedaluwarsa = sisaBerlaku <= 0;
  return (
    <Text style={[styles.timer, kedaluwarsa && styles.timerExpired]}>
      {kedaluwarsa ? 'Code expired. Request a new code below.' : `Code expires in ${mmss(sisaBerlaku)}`}
    </Text>
  );
}

// Dipakai halaman untuk alamat email di subjudul
export const authStyles = StyleSheet.create({
  email: {
    fontFamily: fonts.semiBold,
    color: colors.text,
  },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: 24,
    justifyContent: 'space-between',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logoImage: {
    width: 70,
    height: 20,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FFF1E8',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 30,
    fontFamily: fonts.bold,
    color: colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: fonts.regular,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: 28,
  },
  timer: {
    marginTop: 14,
    fontSize: 13,
    fontFamily: fonts.medium,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  timerExpired: {
    color: colors.alert,
  },
  messageBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginTop: 16,
  },
  errorBox: {
    backgroundColor: '#FEF2F2',
  },
  infoBox: {
    backgroundColor: '#F0FDF4',
  },
  messageText: {
    flex: 1,
    fontSize: 13,
    fontFamily: fonts.medium,
  },
  errorText: {
    color: colors.alert,
  },
  infoText: {
    color: '#15803D',
  },
  footer: {
    width: '100%',
    marginTop: 32,
  },
  button: {
    backgroundColor: '#111827',
    borderRadius: 9999,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.md,
    marginBottom: 20,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    color: '#FFFFFF',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  rowText: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.textSecondary,
  },
  rowMuted: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: '#9CA3AF',
  },
  rowAction: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.text,
  },
  linkRow: {
    alignItems: 'center',
    marginTop: 16,
  },
});
