import { Pressable, type ViewProps } from 'react-native';
import { Label, colors, center } from '@storybook-app/shared-ui';
type Props = {
  label: string;
  onPressIn?: () => void;
  onPress: () => void;
  highlight?: boolean;
  children: ViewProps['children'];
};
export default function PlayerAction({ label, onPressIn, onPress, children, highlight }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      onPressIn={onPressIn}
      onPress={onPress}
      style={[
        center,
        {
          flex: 1,
          height: 62,
          gap: 5,
          borderRadius: 17,
          backgroundColor: highlight ? colors.ink : colors.chip,
        },
      ]}
    >
      {children}
      <Label size={11} color={highlight ? colors.cream : colors.ink}>
        {label}
      </Label>
    </Pressable>
  );
}
