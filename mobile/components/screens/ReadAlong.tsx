import { Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Label, colors, Circle, between, row } from '@storybook-app/shared-ui';
import { useMoonlit } from '../../hooks/useMoonlit';
import { cycle, sizes } from '../../lib/format';
import Back from '../Back';
import MiniPlayer from '../reading/MiniPlayer';
import Transcript from '../reading/Transcript';
export default function ReadAlong() {
  const { player, settings, update } = useMoonlit();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.reading }}>
      <View style={[between, { paddingHorizontal: 20, paddingTop: 4 }]}>
        <Back />
        <View style={[row, { backgroundColor: colors.chip, padding: 3, borderRadius: 25 }]}>
          <Pressable
            accessibilityRole="button"
            hitSlop={4}
            onPress={() => router.dismissTo('/player')}
          >
            <Label face="medium" size={13} style={{ paddingHorizontal: 16, paddingVertical: 10 }}>
              Listen
            </Label>
          </Pressable>
          <Label
            size={13}
            face="bold"
            color={colors.night}
            style={{
              borderRadius: 20,
              overflow: 'hidden',
              backgroundColor: colors.button,
              paddingHorizontal: 16,
              paddingVertical: 10,
            }}
          >
            Read along
          </Label>
        </View>
        <Circle
          label="Text size"
          onPress={() => update({ textSize: cycle(sizes, settings.textSize) })}
        >
          <Label face="title" size={16}>
            Aa
          </Label>
        </Circle>
      </View>
      <Transcript key={player.chapter.id} />
      {player.error && (
        <Label color={colors.muted} style={{ textAlign: 'center', marginBottom: 8 }}>
          {player.error}
        </Label>
      )}
      <MiniPlayer />
    </SafeAreaView>
  );
}
