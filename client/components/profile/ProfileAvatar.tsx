import React, { Component } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface ProfileAvatarProps {
  name: string;
  email: string;
  avatarUri: string | null;
  onEditAvatar: () => void;
}

export default class ProfileAvatar extends Component<ProfileAvatarProps> {
  renderAvatarContent() {
    const { avatarUri } = this.props;

    if (avatarUri) {
      return <Image source={{ uri: avatarUri }} style={styles.avatarImage} />;
    }

    return (
      <View style={styles.emojiFallback}>
        <Text style={styles.emojiText}>🤩</Text>
      </View>
    );
  }

  render() {
    const { name, email, onEditAvatar } = this.props;

    return (
      <View style={styles.container}>
        <View style={styles.avatarWrapper}>
          <View style={styles.avatarCircle}>
            {this.renderAvatarContent()}
          </View>

          <TouchableOpacity
            style={styles.addBadge}
            onPress={onEditAvatar}
            activeOpacity={0.8}
          >
            <Ionicons name="add" size={16} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        <Text style={styles.userName}>{name}</Text>
        <Text style={styles.userEmail}>{email}</Text>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginTop: 28,
    marginBottom: 24,
  },
  avatarWrapper: {
    position: 'relative',
    width: 96,
    height: 96,
  },
  avatarCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 1.5,
    borderColor: '#FA5A00',
    backgroundColor: '#FFF9E6',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  emojiFallback: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  emojiText: {
    fontSize: 48,
  },
  addBadge: {
    position: 'absolute',
    bottom: 0,
    right: 2,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FA5A00',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  userName: {
    marginTop: 14,
    fontSize: 19,
    fontWeight: '700',
    color: '#111111',
  },
  userEmail: {
    marginTop: 4,
    fontSize: 13,
    color: '#7A7A7A',
  },
});