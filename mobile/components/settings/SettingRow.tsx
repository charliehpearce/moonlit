import { View, Pressable } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { ChevronRight, type LucideIcon } from 'lucide-react-native';
import { Label, row, colors, center } from '@storybook-app/shared-ui';
type Props = {
  icon: LucideIcon;
  label: string;
  value: boolean | string;
  onPress?: () => void;
  last?: boolean;
};
export default function SettingRow({ icon: Icon, label, value, onPress, last }: Props) {
  const toggle = typeof value === 'boolean';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole={toggle ? 'switch' : onPress ? 'button' : 'text'}
      accessibilityState={toggle ? { checked: value } : undefined}
      accessibilityLabel={label}
      accessibilityValue={toggle ? undefined : { text: value }}
      style={[
        row,
        {
          minHeight: 51,
          gap: 11,
          borderBottomColor: colors.line,
          borderBottomWidth: last ? 0 : 0.5,
        },
      ]}
    >
      <View
        style={[center, { width: 30, height: 30, borderRadius: 10, backgroundColor: colors.chip }]}
      >
        <Icon color={colors.ink} size={16} />
      </View>
      <Label style={{ flex: 1 }}>{label}</Label>
      {toggle ? (
        <Toggle checked={value} />
      ) : (
        <View style={[row, { gap: 4 }]}>
          <Label color={colors.muted}>{value}</Label>
          {onPress && <ChevronRight size={16} color={colors.muted} />}
        </View>
      )}
    </Pressable>
  );
}

function Toggle({ checked }: { checked: boolean }) {
  const thumb = useAnimatedStyle(() => ({
    transform: [{ translateX: withTiming(checked ? 20 : 0, { duration: 160 }) }],
  }));
  return (
    <View
      style={{
        width: 50,
        height: 30,
        borderRadius: 15,
        padding: 3,
        backgroundColor: checked ? colors.button : colors.line,
      }}
    >
      <Animated.View
        style={[{ width: 24, height: 24, borderRadius: 12, backgroundColor: checked ? colors.night : colors.pale }, thumb]}
      />
    </View>
  );
}
