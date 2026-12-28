import { useMoonlit } from '../../hooks/useMoonlit';
import { Pressable } from 'react-native';
import { router } from 'expo-router';
import { Label, colors } from '@storybook-app/shared-ui';
import type { Story } from '../../lib/types';
import { duration, minutes } from '../../lib/format';
import Artwork from '../Artwork';
export default function ShelfCard({ story }: { story: Story }) {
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
      style={{ width: 140, gap: 7 }}
    >
      <Artwork asset={story.coverImage} width={140} height={176} radius={18} top />
      <Label face="title" size={15.5} style={{ lineHeight: 19, minHeight: 38 }}>
        {story.title}
      </Label>
      <Label size={12} color={colors.muted}>
        {story.chapters.length} chapters · {minutes(duration(story))}
      </Label>
    </Pressable>
  );
}
