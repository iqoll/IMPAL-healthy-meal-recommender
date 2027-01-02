import React, { Component } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { router, Stack } from 'expo-router';
import ProfileHeader from '@/components/profile/ProfileHeader';
import { apiRequest } from '@/services/api';
import { showError, showMessage } from '@/utils/confirm';

interface FeedbackScreenState {
  message: string;
  isSubmitting: boolean;
}

export default class FeedbackScreen extends Component<{}, FeedbackScreenState> {
  constructor(props: {}) {
    super(props);

    this.state = {
      message: '',
      isSubmitting: false,
    };
  }

  handleBackPress = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/profile');
    }
  };

  handleChangeMessage = (text: string) => {
    this.setState({ message: text });
  };

  // Tombol aktif hanya kalau ada isi (bukan cuma spasi) dan tidak sedang mengirim
  canSubmit = (): boolean => {
    const { message, isSubmitting } = this.state;
    return message.trim().length > 0 && !isSubmitting;
  };

  // Simpan ke server (server/routes/feedback.ts). Gagal -> ApiError berisi pesan yang siap ditampilkan.
  sendFeedback = async (message: string): Promise<void> => {
    await apiRequest('/api/feedback', { method: 'POST', body: { pesan: message } });
  };

  handleSubmit = async () => {
    if (!this.canSubmit()) {
      return;
    }

    const message = this.state.message.trim();
    this.setState({ isSubmitting: true });

    try {
      await this.sendFeedback(message);
      this.setState({ message: '', isSubmitting: false });
      // Di web dialog ini menahan kode sampai OK ditekan, baru kembali ke halaman sebelumnya.
      // Di HP dialognya tetap tampil di atas halaman sebelumnya.
      showMessage('Terima kasih!', 'Feedback kamu sudah terkirim.');
      this.handleBackPress();
    } catch (error) {
      // Teks yang sudah diketik tidak dihapus, jadi bisa langsung dikirim ulang
      this.setState({ isSubmitting: false });
      showError(
        'Gagal mengirim',
        `Feedback belum terkirim. ${error instanceof Error ? error.message : 'Coba lagi ya.'}`,
      );
    }
  };

  render() {
    const { message, isSubmitting } = this.state;
    const enabled = this.canSubmit();

    return (
      <View style={styles.screen}>
        {/* Sembunyikan header bawaan Expo Router dari sini, jadi _layout.tsx tidak perlu diubah */}
        <Stack.Screen options={{ headerShown: false }} />

        <ProfileHeader title="Send Feedback" onBackPress={this.handleBackPress} />

        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.subtitle}>
              Time is your most valuable resource. We are here to get this right for you.
            </Text>

            <TextInput
              style={styles.input}
              value={message}
              onChangeText={this.handleChangeMessage}
              placeholder="How can we improve for you? (If you're reporting a bug, how did it happen?)"
              placeholderTextColor="#B5B5B5"
              multiline
              textAlignVertical="top"
              maxLength={1000}
              editable={!isSubmitting}
              selectionColor="#FF6418"
            />

            <TouchableOpacity
              style={[
                styles.submitButton,
                !enabled && !isSubmitting && styles.submitButtonDisabled,
              ]}
              onPress={this.handleSubmit}
              disabled={!enabled}
              activeOpacity={0.8}
            >
              {isSubmitting ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.submitText}>Send feedback</Text>
              )}
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 32,
  },
  subtitle: {
    fontFamily: 'Jakarta-Regular',
    fontSize: 13,
    lineHeight: 19,
    color: '#6B6B6B',
    marginBottom: 16,
  },
  input: {
    minHeight: 160,
    backgroundColor: '#F9F9F9',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EFEFEF',
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 14,
    fontFamily: 'Jakarta-Regular',
    fontSize: 14,
    lineHeight: 20,
    color: '#1A1A1A',
  },
  submitButton: {
    height: 52,
    marginTop: 16,
    borderRadius: 12,
    backgroundColor: '#FF6418',
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.4,
  },
  submitText: {
    fontFamily: 'Jakarta-SemiBold',
    fontSize: 15,
    color: '#FFFFFF',
  },
});