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
    <View style={{ paddingHorizontal: 24 }}>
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
        minimumTrackTintColor={colors.cream}
        maximumTrackTintColor={colors.line}
        thumbSize={16}
        thumbTintColor={colors.ink}
        style={{ height: 44 }}
      />
      <View style={[between, { marginTop: -2 }]}>
        <Label size={13} color={colors.muted} style={{ fontVariant: ['tabular-nums'] }}>
          {time(drag ?? player.position)}
        </Label>
        <Label size={13} color={colors.muted} style={{ fontVariant: ['tabular-nums'] }}>
          −{time(player.duration - (drag ?? player.position))}
        </Label>
      </View>
    </View>
  );
}
