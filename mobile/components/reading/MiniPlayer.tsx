import { View, Pressable } from 'react-native';
import { Label, Meter, row, colors } from '@storybook-app/shared-ui';
import { cycle, speeds, time } from '../../lib/format';
import { useMoonlit } from '../../hooks/useMoonlit';
import PlayToggle from '../player/PlayToggle';
export default function MiniPlayer() {
  const { settings, library, player, update } = useMoonlit();
  return (
    <View
      style={[
        row,
        {
          gap: 12,
          marginHorizontal: 16,
          padding: 12,
          backgroundColor: colors.card,
          borderRadius: 24,
        },
      ]}
    >
      <PlayToggle mini />
      <View style={{ flex: 1, gap: 7 }}>
        <View style={row}>
          <Label numberOfLines={1} size={12} face="bold" style={{ flex: 1 }} color={colors.cream}>
            {library.narrator}
            {player.playing ? ' is reading' : ''}
          </Label>
          <Label size={12} color={colors.pale}>
            {time(player.position)} / {time(player.duration)}
          </Label>
        </View>
        <View style={row}>
          <Meter dark fraction={player.position / player.duration} />
        </View>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Playback speed"
        onPress={() => update({ speed: cycle(speeds, settings.speed) })}
        style={{
          backgroundColor: colors.soft,
          borderRadius: 14,
          width: 44,
          height: 44,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Label size={13} color={colors.cream}>
          {settings.speed.toFixed(1)}×
        </Label>
      </Pressable>
    </View>
  );
}
