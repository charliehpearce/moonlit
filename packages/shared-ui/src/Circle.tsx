import { Pressable, type PressableProps } from 'react-native';
import { colors, center } from './theme';
type Props = Omit<PressableProps, 'style'> & { label: string; size?: number; background?: string };
export function Circle({ size = 44, label, background = colors.chip, ...props }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      {...props}
      style={[
        center,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: background,
          opacity: props.disabled ? 0.5 : 1,
        },
      ]}
    />
  );
}
