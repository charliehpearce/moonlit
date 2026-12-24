import { View } from 'react-native';
import { colors } from './theme';
export function Meter({ fraction, dark = false }: { fraction: number; dark?: boolean }) {
  return (
    <View
      style={{
        height: 4,
        borderRadius: 4,
        flex: 1,
        backgroundColor: dark ? colors.soft : colors.line,
      }}
    >
      <View
        style={{
          height: 4,
          borderRadius: 4,
          width: `${Math.min(1, Math.max(0, fraction)) * 100}%`,
          backgroundColor: dark ? colors.brightGold : colors.gold,
        }}
      />
    </View>
  );
}
