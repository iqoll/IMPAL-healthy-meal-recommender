import React, { Component } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  Pressable,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface SuccessPopupProps {
  visible: boolean;
  onClose: () => void;
  message?: string;
  cancelText?: string;
  confirmText?: string;
  busy?: boolean;
  onCancel?: () => void;
  onConfirm?: () => void;
}

export default class SuccessPopup extends Component<SuccessPopupProps> {
  handleDismiss = () => {
    if (this.props.busy) return;
    this.props.onClose();
  };

  handleCancel = () => {
    if (this.props.busy) return;
    const { onCancel, onClose } = this.props;
    if (onCancel) {
      onCancel();
    } else {
      onClose();
    }
  };

  handleConfirm = () => {
    if (this.props.busy) return;
    const { onConfirm, onClose } = this.props;
    if (onConfirm) {
      onConfirm();
    } else {
      onClose();
    }
  };

  render() {
    const {
      visible,
      message = 'Your food is added to daily meals',
      cancelText = 'Cancel',
      confirmText = 'OK',
      busy = false,
    } = this.props;

    return (
      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={this.handleDismiss}
      >
        <View style={styles.overlay}>
          <Pressable style={styles.backdrop} onPress={this.handleDismiss} />

          <View style={styles.card}>
            {/* Ikon Centang Hijau */}
            <View style={styles.iconCircle}>
              <Ionicons name="checkmark" size={38} color="#8ED02E" />
            </View>

            {/* Pesan */}
            <Text style={styles.message}>{message}</Text>

            {/* Tombol Cancel & OK */}
            <View style={styles.actions}>
              <TouchableOpacity
                style={[styles.cancelButton, busy && styles.buttonDisabled]}
                onPress={this.handleCancel}
                disabled={busy}
                activeOpacity={0.75}
              >
                <Text style={styles.cancelText}>{cancelText}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.confirmButton, busy && styles.buttonDisabled]}
                onPress={this.handleConfirm}
                disabled={busy}
                activeOpacity={0.8}
              >
                <Text style={styles.confirmText}>{confirmText}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  }
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
  },
  card: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingTop: 26,
    paddingBottom: 18,
    paddingHorizontal: 22,
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
  },
  iconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 5,
    borderColor: '#8ED02E',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  message: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 20,
  },
  actions: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  cancelButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 18,
  },
  cancelText: {
    fontSize: 13.5,
    fontWeight: '500',
    color: '#111111',
  },
  confirmButton: {
    backgroundColor: '#FA5A00',
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 22,
  },
  confirmText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});