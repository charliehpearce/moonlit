import { useMoonlit } from '../../hooks/useMoonlit';
import { Pressable } from 'react-native';
import { router } from 'expo-router';
import { Label, colors } from '@storybook-app/shared-ui';
import type { Story } from '../../lib/types';
import { duration, minutes } from '../../lib/format';
import Artwork from '../Artwork';
export default function ShelfCard({ story, width }: { story: Story; width: number }) {
  const { artwork, player, progress } = useMoonlit();
  const current = story.id === player.story.id && (player.playing || !!progress[story.id]?.updatedAt);
  function openStory() {
    if (current) {
      router.push('/player');
    } else {
      router.push({ pathname: '/story', params: { id: story.id } });
    }
  }
  return (
    <Pressable
      accessibilityRole="button"
      onPressIn={() => artwork.warm(current ? story.playerImage : story.heroImage)}
      onPress={openStory}
      style={{ width, gap: 5 }}
    >
      <Artwork asset={story.coverImage} height={width * 1.06} radius={12} top />
      <Label face="title" size={20} style={{ lineHeight: 23, minHeight: 46, marginHorizontal: 3 }}>
        {story.title}
      </Label>
      <Label size={15} style={{ marginHorizontal: 3 }} color={colors.muted}>
        {story.chapters.length} chapters · {minutes(duration(story))}
      </Label>
    </Pressable>
  );
}
