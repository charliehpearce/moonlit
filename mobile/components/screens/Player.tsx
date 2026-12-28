import { View, ScrollView, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AudioLines, BookOpen, List, Moon, SkipBack, SkipForward } from 'lucide-react-native';
import { Label, colors, between, row, Circle } from '@storybook-app/shared-ui';
import { cycle, speeds } from '../../lib/format';
import { useMoonlit } from '../../hooks/useMoonlit';
import Back from '../Back';
import Artwork from '../Artwork';
import PlayerAction from '../player/PlayerAction';
import PlayToggle from '../player/PlayToggle';
import Scrubber from '../player/Scrubber';
import Skip from '../player/Skip';
export default function Player() {
  const { from } = useLocalSearchParams();
  const { top, bottom } = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const { player, artwork, library, settings, update } = useMoonlit();
  const { chapter, story } = player;
  return (
    <ScrollView
      style={{ backgroundColor: colors.player }}
      contentContainerStyle={{ paddingBottom: bottom + 12 }}
    >
      <Artwork
        asset={story.playerImage}
        settleOnEntry={from !== 'story'}
        preview={from === 'story' ? story.heroImage : story.coverImage}
        height={Math.min(400, height * 0.46)}
        blend={colors.player}
        fade={42}
        top
      />
      <View style={{ position: 'absolute', top: top + 4, left: 20 }}>
        <Back glass />
      </View>
      <View style={{ alignItems: 'center', gap: 10, marginTop: 14, paddingHorizontal: 25 }}>
        <Label caps size={12} color={colors.muted}>
          Chapter {chapter.number} of {story.chapters.length}
        </Label>
        <Label face="title" size={28} style={{ textAlign: 'center', lineHeight: 32 }}>
          {story.title}
        </Label>
        <View
          style={[
            row,
            {
              borderRadius: 20,
              padding: 5,
              paddingRight: 12,
              gap: 8,
              backgroundColor: colors.chip,
            },
          ]}
        >
          <View style={{ padding: 5, borderRadius: 14, backgroundColor: colors.ink }}>
            <AudioLines size={14} color={colors.cream} />
          </View>
          <Label size={13}>Read to you by {library.narrator}</Label>
        </View>
      </View>
      {player.error && (
        <Label
          accessibilityRole="alert"
          color={colors.muted}
          size={12}
          style={{ textAlign: 'center', marginTop: 6 }}
        >
          {player.error}
        </Label>
      )}
      <Scrubber key={chapter.id} />
      <View style={[between, { paddingHorizontal: 23, marginTop: 14 }]}>
        <Circle background={colors.clear} label="Previous chapter" onPress={player.previous}>
          <SkipBack color={colors.ink} fill={colors.ink} size={18} />
        </Circle>
        <Skip seconds={-15} />
        <PlayToggle />
        <Skip seconds={30} />
        <Circle
          background={colors.clear}
          label="Next chapter"
          onPress={player.next}
          disabled={chapter.number === story.chapters.length}
        >
          <SkipForward color={colors.ink} fill={colors.ink} size={18} />
        </Circle>
      </View>
      <View style={[row, { marginHorizontal: 20, gap: 8, marginTop: 24 }]}>
        <PlayerAction
          label="Speed"
          onPress={() => update({ speed: cycle(speeds, settings.speed) })}
        >
          <Label face="bold" size={15}>
            {settings.speed.toFixed(1)}×
          </Label>
        </PlayerAction>
        <PlayerAction
          label={player.sleepLabel === 'Sleep' ? 'Sleep' : 'Sleep ' + player.sleepLabel}
          onPress={player.cycleSleep}
        >
          <Moon size={16} color={colors.ink} />
        </PlayerAction>
        <PlayerAction
          label="Chapters"
          onPressIn={() => artwork.warm(story.heroImage)}
          onPress={() =>
            router.push({ pathname: '/story', params: { id: story.id, from: 'player' } })
          }
        >
          <List size={16} color={colors.ink} />
        </PlayerAction>
        <PlayerAction label="Read along" highlight onPress={() => router.push('/read')}>
          <BookOpen size={16} color={colors.cream} />
        </PlayerAction>
      </View>
    </ScrollView>
  );
}
