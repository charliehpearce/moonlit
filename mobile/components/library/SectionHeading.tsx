import { View } from 'react-native';
import { Label, colors, row } from '@storybook-app/shared-ui';

export default function SectionHeading({ children }: { children: string }) {
  return (
    <View style={[row, { gap: 12, marginBottom: 12 }]}>
      <Label accessibilityRole="header" face="title" size={22}>
        {children}
      </Label>
      <View style={{ flex: 1, height: 1, backgroundColor: colors.line }} />
    </View>
  );
}
