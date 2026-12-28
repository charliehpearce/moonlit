import { Pressable, type ViewProps } from 'react-native';
import { Label, colors, center } from '@storybook-app/shared-ui';
type Props = {
  label: string;
  onPressIn?: () => void;
  onPress: () => void;
  children: ViewProps['children'];
};
export default function PlayerAction({ label, onPressIn, onPress, children }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      onPressIn={onPressIn}
      onPress={onPress}
      style={[center, { flex: 1, minHeight: 62, gap: 6 }]}
    >
      {children}
      <Label size={14} color={colors.muted} style={{ textAlign: 'center' }}>
        {label}
      </Label>
    </Pressable>
  );
}
