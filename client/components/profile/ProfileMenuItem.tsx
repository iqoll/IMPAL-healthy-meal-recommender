import React, { Component, ComponentProps } from 'react';
import { View, Text, TouchableOpacity, Switch, StyleSheet } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

type IoniconName = ComponentProps<typeof Ionicons>['name'];
type MaterialIconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

interface ProfileMenuItemProps {
  label: string;
  iconFamily?: 'Ionicons' | 'MaterialCommunityIcons';
  iconName: IoniconName | MaterialIconName;
  type?: 'link' | 'switch';
  switchValue?: boolean;
  onPress?: () => void;
  onToggleSwitch?: (value: boolean) => void;
}

export default class ProfileMenuItem extends Component<ProfileMenuItemProps> {
  renderLeftIcon() {
    const { iconFamily = 'Ionicons', iconName } = this.props;

    if (iconFamily === 'MaterialCommunityIcons') {
      return (
        <MaterialCommunityIcons
          name={iconName as MaterialIconName}
          size={22}
          color="#1E1E1E"
        />
      );
    }

    return <Ionicons name={iconName as IoniconName} size={22} color="#1E1E1E" />;
  }

  renderRightControl() {
    const { type = 'link', switchValue = false, onToggleSwitch } = this.props;

    if (type === 'switch') {
      return (
        <Switch
          value={switchValue}
          onValueChange={onToggleSwitch}
          trackColor={{ false: '#E0E0E0', true: '#FCD5BE' }}
          thumbColor={switchValue ? '#FA5A00' : '#F4F3F4'}
          ios_backgroundColor="#E0E0E0"
        />
      );
    }

    return <Ionicons name="chevron-forward" size={20} color="#1E1E1E" />;
  }

  render() {
    const { label, type = 'link', onPress } = this.props;
    const isSwitch = type === 'switch';

    if (isSwitch) {
      return (
        <View style={styles.card}>
          <View style={styles.leftSection}>
            {this.renderLeftIcon()}
            <Text style={styles.label}>{label}</Text>
          </View>
          {this.renderRightControl()}
        </View>
      );
    }

    return (
      <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
        <View style={styles.leftSection}>
          {this.renderLeftIcon()}
          <Text style={styles.label}>{label}</Text>
        </View>
        {this.renderRightControl()}
      </TouchableOpacity>
    );
  }
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F6F6F7',
    borderRadius: 12,
    paddingVertical: 15,
    paddingHorizontal: 16,
    marginBottom: 14,
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  label: {
    marginLeft: 14,
    fontSize: 15,
    fontWeight: '500',
    color: '#1E1E1E',
  },
});