import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { TextInput } from '@/shared/AppText';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, shadows } from '@/styles/global';

// Isi kolom disimpan di halaman Chat (bukan di sini), supaya halaman bisa mengisinya
// sendiri, mis. saat tombol "Recipe" di kartu menu ditekan.
interface ChatInputProps {
  value: string;
  onChangeText: (text: string) => void;
  onSend: (text: string) => void;
  onMicPress?: () => void;
  disabled?: boolean;
}

export default function ChatInput({ value, onChangeText, onSend, onMicPress, disabled = false }: ChatInputProps) {
  const canSend = value.trim().length > 0 && !disabled;

  const handleSend = () => {
    if (!canSend) return;
    onSend(value.trim());
    onChangeText('');
  };

  return (
    <View style={styles.container}>
      {/* Tombol Mikrofon */}
      <TouchableOpacity onPress={onMicPress} style={styles.micButton} activeOpacity={0.7} hitSlop={8}>
        <Ionicons name="mic-outline" size={24} color={colors.text} />
      </TouchableOpacity>

      {/* Kolom Pesan */}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder="Write your message here..."
        placeholderTextColor={colors.text}
        style={styles.input}
        multiline
        accessibilityLabel="Message"
      />

      {/* Tombol Kirim */}
      <TouchableOpacity
        onPress={handleSend}
        disabled={!canSend}
        style={[styles.sendButton, !canSend && styles.sendButtonDisabled]}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel="Send message"
      >
        <Ionicons name="paper-plane-outline" size={20} color="#FFFFFF" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 999,
    paddingLeft: 16,
    paddingRight: 8,
    paddingVertical: 8,
    ...shadows.lg,
  },
  micButton: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    maxHeight: 100,
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.text,
    paddingVertical: 8,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
});
