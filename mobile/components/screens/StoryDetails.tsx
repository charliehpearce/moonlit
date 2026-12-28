import { chapterStatus } from '../../lib/chapters';
import { Pressable, View, ScrollView, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Play } from 'lucide-react-native';
import { Label, row, colors } from '@storybook-app/shared-ui';
import { useMoonlit } from '../../hooks/useMoonlit';
import { minutes, duration } from '../../lib/format';
import type { Chapter } from '../../lib/types';
import Artwork from '../Artwork';
import Back from '../Back';
import SectionHeading from '../library/SectionHeading';
import ChapterRow from '../library/ChapterRow';

export default function StoryDetails() {
  const { id, from } = useLocalSearchParams();
  const { library, artwork, player, progress } = useMoonlit();
  const { top, bottom } = useSafeAreaInsets();
  const story = library.stories.find((s) => s.id === id) ?? player.story;
  const record = progress[story.id];
  const { heard, next, resume } = chapterStatus(story, record);
  function listen(chapter?: Chapter) {
    player.play(story, chapter ?? (resume ? undefined : next ?? story.chapters[0]));
    if (from === 'player') router.back();
    else router.replace({ pathname: '/player', params: { from: 'story' } });
  }
  const { width } = useWindowDimensions();
  const heroHeight = Math.min(width * 1.06, 600);
  return (
    <ScrollView
      style={{ backgroundColor: colors.accent }}
      contentContainerStyle={{ paddingBottom: bottom + 20 }}
    >
      <Artwork
        asset={story.heroImage}
        settleOnEntry={from !== 'player'}
        preview={from === 'player' ? story.playerImage : story.coverImage}
        height={heroHeight}
        blend={colors.accent}
        fade={heroHeight * 0.35}
        shadeTitle
        top
      />
      <View style={{ position: 'absolute', top, left: 10 }}>
        <Back plain />
      </View>
      <View style={{ paddingHorizontal: 26, marginTop: -heroHeight * 0.23 }}>
        <Label face="title" size={35} style={{ lineHeight: 38 }}>
          {story.title}
        </Label>
        <Label size={15} color={colors.muted} style={{ marginTop: 10 }}>
          Read by {library.narrator}
        </Label>
        <Label color={colors.muted} style={{ marginTop: 10 }}>
          {minutes(duration(story))}  ·  {story.chapters.length} chapters
        </Label>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Listen"
          onPressIn={() => artwork.warm(story.playerImage)}
          onPress={() => listen()}
          style={[
            row,
            {
              marginVertical: 16,
              backgroundColor: colors.button,
              borderRadius: 9,
              minHeight: 46,
              gap: 9,
              justifyContent: 'center',
            },
          ]}
        >
          <Play size={18} color={colors.night} fill={colors.night} />
          <Label size={16} face="bold" color={colors.night}>Listen</Label>
        </Pressable>
        <Label color={colors.pale} size={16} style={{ lineHeight: 23, marginBottom: 26 }}>
          {story.blurb}
        </Label>
        <SectionHeading>Chapters</SectionHeading>
        {story.chapters.map((c) => (
          <ChapterRow
            chapter={c}
            key={c.id}
            next={c === next}
            heard={c !== next && heard.includes(c)}
            onPress={() => listen(c)}
          />
        ))}
      </View>
    </ScrollView>
  );
}
