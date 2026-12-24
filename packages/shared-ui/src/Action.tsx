import { Pressable, Text } from 'react-native';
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
      className={secondary ? 'py-3' : 'rounded-xl bg-accent py-4 active:opacity-80'}
    >
      <Text
        className={
          secondary
            ? 'text-center font-semibold text-accent'
            : 'text-center text-base font-semibold text-surface'
        }
      >
        {label}
      </Text>
    </Pressable>
  );
}
