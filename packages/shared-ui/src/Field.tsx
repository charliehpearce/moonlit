import { Text, TextInput, type TextInputProps } from 'react-native';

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
