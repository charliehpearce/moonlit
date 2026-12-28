import { Pressable, Text } from 'react-native';
import { colors } from './theme';

type ActionProps = {
  label: string;
  onPress: () => void;
  secondary?: boolean;
  disabled?: boolean;
};

export function Action({ label, onPress, secondary, disabled }: ActionProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      disabled={disabled}
      className={secondary ? 'py-3' : 'rounded-xl py-4 active:opacity-80'}
      style={secondary ? undefined : { backgroundColor: colors.button }}
    >
      <Text
        className="text-center text-base font-semibold"
        style={{ color: secondary ? colors.ink : colors.night }}
      >
        {label}
      </Text>
    </Pressable>
  );
}
