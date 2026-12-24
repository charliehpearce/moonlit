import { Text, type TextProps } from 'react-native';
import { colors, fonts } from './theme';
interface Props extends TextProps {
  size?: number;
  face?: keyof typeof fonts;
  color?: string;
  caps?: boolean;
}
export function Label({
  face = 'regular',
  size = 14,
  color = colors.ink,
  caps,
  style,
  ...props
}: Props) {
  return (
    <Text
      {...props}
      style={[
        { fontFamily: fonts[face], fontSize: size, color },
        caps && { textTransform: 'uppercase', letterSpacing: 1.2, fontFamily: fonts.bold },
        style,
      ]}
    />
  );
}
