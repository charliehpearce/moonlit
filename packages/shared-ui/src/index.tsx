import { Pressable, Text, TextInput, type TextInputProps } from 'react-native';

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <>
      <Text className="font-medium text-ink">{label}</Text>
      <TextInput
        {...props}
        accessibilityLabel={label}
        autoCapitalize="none"
        autoCorrect={false}
        className="rounded-xl border border-line bg-surface px-4 py-3 text-base text-ink"
      />
    </>
  );
}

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
      <Text className={secondary ? 'text-center font-semibold text-accent' : 'text-center text-base font-semibold text-surface'}>
        {label}
      </Text>
    </Pressable>
  );
}
