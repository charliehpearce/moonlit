import { chapterStatus } from '../../lib/chapters';
import { View, ScrollView } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Clock, Bookmark, Check, List, Headphones } from 'lucide-react-native';
import { Label, Circle, between, row, colors } from '@storybook-app/shared-ui';
import { useMoonlit } from '../../hooks/useMoonlit';
import { minutes, duration } from '../../lib/format';
import type { Chapter } from '../../lib/types';
import Artwork from '../Artwork';
import Back from '../Back';
import ChapterRow from '../library/ChapterRow';

export default function StoryDetails() {
  const { id, from } = useLocalSearchParams();
  const { library, artwork, player, progress, save } = useMoonlit();
  const { top, bottom } = useSafeAreaInsets();
  const story = library.stories.find((s) => s.id === id) ?? player.story;
  const record = progress[story.id];
  const { heard, next, resume } = chapterStatus(story, record);
  function listen(chapter?: Chapter) {
    player.play(story, chapter ?? (resume ? undefined : next ?? story.chapters[0]));
    if (from === 'player') router.back();
    else router.replace({ pathname: '/player', params: { from: 'story' } });
  }
  function bookmark() {
    save({
      ...(record ?? {
        storyId: story.id,
        chapterId: story.chapters[0].id,
        positionSec: 0,
        heardChapterIds: [],
        updatedAt: '',
      }),
      saved: !record?.saved,
    });
  }
  const stats = [
    [Clock, minutes(duration(story))],
    [List, story.chapters.length + ' chapters'],
    [Check, heard.length + ' of ' + story.chapters.length + ' heard'],
  ] as const;
  return (
    <ScrollView
      style={{ backgroundColor: colors.accent }}
      contentContainerStyle={{ paddingBottom: bottom + 20 }}
    >
      <Artwork
        asset={story.heroImage}
        settleOnEntry={from !== 'player'}
        preview={from === 'player' ? story.playerImage : story.coverImage}
        height={550}
        blend={colors.accent}
        fade={180}
        top
      />
      <View style={[between, { position: 'absolute', top: top + 4, left: 20, right: 20 }]}>
        <Back dark />
        <Circle
          label={record?.saved ? 'Remove bookmark' : 'Save story'}
          onPress={bookmark}
          background={colors.shade}
        >
          <Bookmark
            color={colors.cream}
            fill={record?.saved ? colors.cream : colors.clear}
            size={19}
          />
        </Circle>
      </View>
      <View style={{ paddingHorizontal: 24, marginTop: -150 }}>
        <View style={[between, { gap: 10 }]}>
          <Label face="title" color={colors.cream} size={32} style={{ flex: 1, lineHeight: 36 }}>
            {story.title}
          </Label>
          <Circle
            label="Listen"
            onPressIn={() => artwork.warm(story.playerImage)}
            size={70}
            background={colors.night}
            onPress={() => listen()}
          >
            <Headphones color={colors.cream} />
          </Circle>
        </View>
        <Label color={colors.pale} style={{ marginTop: 8 }}>
          Read by {library.narrator}
        </Label>
        <View style={[row, { marginVertical: 18, gap: 8, flexWrap: 'wrap' }]}>
          {story.tags.map((tag) => (
            <Label
              key={tag}
              color={colors.cream}
              face="bold"
              size={13}
              style={{
                backgroundColor: colors.soft,
                paddingHorizontal: 15,
                paddingVertical: 10,
                borderRadius: 24,
                overflow: 'hidden',
              }}
            >
              {tag}
            </Label>
          ))}
        </View>
        <View
          style={[
            between,
            {
              paddingVertical: 13,
              borderColor: colors.soft,
              borderTopWidth: 1,
              borderBottomWidth: 1,
            },
          ]}
        >
          {stats.map(([Icon, value]) => (
            <View key={value} style={[row, { gap: 5 }]}>
              <Icon size={15} color={colors.pale} />
              <Label color={colors.pale} size={13}>
                {value}
              </Label>
            </View>
          ))}
        </View>
        <Label color={colors.pale} size={15} style={{ marginTop: 14, lineHeight: 23 }}>
          {story.blurb}
        </Label>
        <Label
          face="title"
          size={22}
          color={colors.cream}
          style={{ marginTop: 26, marginBottom: 8 }}
        >
          Chapters
        </Label>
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
