import { View, ScrollView, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BookOpen, List, Moon, SkipBack, SkipForward } from 'lucide-react-native';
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
  const { height, width } = useWindowDimensions();
  const { player, artwork, library, settings, update } = useMoonlit();
  const { chapter, story } = player;
  const artworkHeight = Math.min(width - 40, Math.max(210, height - top - bottom - 426));

  function openChapters() {
    router.push({ pathname: '/story', params: { id: story.id, from: 'player' } });
  }

  return (
    <ScrollView
      style={{ backgroundColor: colors.player }}
      contentContainerStyle={{ flexGrow: 1, paddingTop: top, paddingBottom: bottom + 24 }}
    >
      <View style={[between, { flexGrow: 1, maxHeight: 70, paddingHorizontal: 10, marginBottom: 12 }]}>
        <Back plain />
        <Label size={15} color={colors.muted}>
          Chapter {chapter.number} of {story.chapters.length}
        </Label>
        <View style={{ width: 44 }} />
      </View>
      <View style={{ paddingHorizontal: 20 }}>
        <Artwork
          asset={story.playerImage}
          settleOnEntry={from !== 'story'}
          preview={from === 'story' ? story.heroImage : story.coverImage}
          height={artworkHeight}
          radius={12}
          top
        />
      </View>
      <View style={{ gap: 8, marginTop: 20, paddingHorizontal: 24 }}>
        <Label face="title" size={30} style={{ lineHeight: 33 }}>
          {story.title}
        </Label>
        <Label size={15} color={colors.muted}>Read by {library.narrator}</Label>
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
      <View style={{ paddingTop: 12 }}>
        <Scrubber key={chapter.id} />
        <View style={[between, { paddingHorizontal: 24, marginTop: 20 }]}>
          <Circle background={colors.clear} label="Previous chapter" onPress={player.previous}>
            <SkipBack color={colors.ink} fill={colors.ink} size={22} />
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
            <SkipForward color={colors.ink} fill={colors.ink} size={22} />
          </Circle>
        </View>
        <View style={[row, { marginHorizontal: 10, marginTop: 24 }]}>
          <PlayerAction
            label="Speed"
            onPress={() => update({ speed: cycle(speeds, settings.speed) })}
          >
            <Label size={18} style={{ lineHeight: 25 }}>
              {settings.speed.toFixed(1)}×
            </Label>
          </PlayerAction>
          <PlayerAction
            label={player.sleepLabel === 'Sleep' ? 'Sleep' : 'Sleep ' + player.sleepLabel}
            onPress={player.cycleSleep}
          >
            <Moon size={25} strokeWidth={1.8} color={colors.ink} />
          </PlayerAction>
          <PlayerAction
            label="Chapters"
            onPressIn={() => artwork.warm(story.heroImage)}
            onPress={openChapters}
          >
            <List size={25} strokeWidth={1.8} color={colors.ink} />
          </PlayerAction>
          <PlayerAction label="Read along" onPress={() => router.push('/read')}>
            <BookOpen size={25} strokeWidth={1.8} color={colors.ink} />
          </PlayerAction>
        </View>
      </View>
    </ScrollView>
  );
}
