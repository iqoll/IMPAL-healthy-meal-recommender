// components/DetailRow.tsx
// Satu baris "label ........ value" untuk mode baca. Mode edit memakai DetailInput.
import { StyleSheet, View } from 'react-native';
import { Text } from '@/shared/AppText';
import { fonts } from '@/styles/global';

interface DetailRowProps {
  label: string;
  value: string;
}

export default function DetailRow({ label, value }: DetailRowProps) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 57,
    borderBottomWidth: 1,
    borderBottomColor: '#DCDCDC',
  },
  label: {
    fontSize: 14,
    fontFamily: fonts.regular,
    color: '#9A9A9A',
  },
  value: {
    flex: 1,
    marginLeft: 16,
    textAlign: 'right',
    fontSize: 15,
    fontFamily: fonts.medium,
    color: '#000000',
  },
});
