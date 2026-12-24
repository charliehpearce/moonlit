import Slider from '@react-native-community/slider';
import { useState } from 'react';
import { View } from 'react-native';
import { Label, colors, between } from '@storybook-app/shared-ui';
import { useMoonlit } from '../../hooks/useMoonlit';
import { time } from '../../lib/format';

export default function Scrubber() {
  const { player } = useMoonlit();
  const [drag, set] = useState<number>();
  return (
    <View style={{ paddingHorizontal: 28 }}>
      <Slider
        accessibilityLabel="Chapter position"
        minimumValue={0}
        maximumValue={player.duration}
        value={drag ?? player.position}
        onValueChange={set}
        onSlidingComplete={(v) => {
          set(undefined);
          player.seek(v);
        }}
        minimumTrackTintColor={colors.gold}
        maximumTrackTintColor={colors.line}
        thumbTintColor={colors.ink}
        style={{ height: 44 }}
      />
      <View style={[between, { marginTop: -6 }]}>
        <Label size={12} color={colors.muted}>
          {time(drag ?? player.position)}
        </Label>
        <Label size={12} color={colors.muted}>
          −{time(player.duration - (drag ?? player.position))}
        </Label>
      </View>
    </View>
  );
}
