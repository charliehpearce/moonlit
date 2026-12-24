import { View } from 'react-native';
import { Label, colors } from '@storybook-app/shared-ui';
import type { ReactNode } from 'react';
export default function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={{ marginTop: 21, gap: 7 }}>
      <Label caps color={colors.muted} size={11} style={{ marginLeft: 4 }}>
        {title}
      </Label>
      <View style={{ paddingHorizontal: 13, borderRadius: 19, backgroundColor: colors.card }}>
        {children}
      </View>
    </View>
  );
}
