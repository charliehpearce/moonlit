import { Pressable, View } from 'react-native';
import { Play } from 'lucide-react-native';
import { router } from 'expo-router';
import { Label, Circle, Meter, colors, row } from '@storybook-app/shared-ui';
import { useMoonlit } from '../../hooks/useMoonlit';
import Artwork from '../Artwork';
export default function ContinueCard() {
  const { player, artwork } = useMoonlit();
  const { story, chapter, duration, position } = player;
  return (
    <View
      style={[
        row,
        {
          gap: 12,
          marginHorizontal: 20,
          padding: 14,
          borderRadius: 23,
          backgroundColor: colors.card,
          marginTop: -12,
          boxShadow: '0 8px 24px ' + colors.line,
        },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={story.title}
        onPressIn={() => artwork.warm(story.playerImage)}
        onPress={() => router.push('/player')}
        style={[row, { gap: 12, flex: 1 }]}
      >
        <Artwork asset={story.coverImage} height={72} width={72} radius={14} top />
        <View style={{ flex: 1, gap: 4 }}>
          <Label size={10.5} color={colors.muted} caps>
            Continue · Ch. {chapter.number} of {story.chapters.length}
          </Label>
          <Label size={16} face="title" numberOfLines={3}>
            {story.title}
          </Label>
          <View style={[row, { gap: 8, marginTop: 3 }]}>
            <Meter fraction={position / duration} />
            <Label size={12} color={colors.muted}>
              {Math.ceil((duration - position) / 60)} min left
            </Label>
          </View>
        </View>
      </Pressable>
      <Circle
        label="Continue listening"
        onPressIn={() => artwork.warm(story.playerImage)}
        background={colors.ink}
        size={52}
        onPress={() => {
          if (!player.playing) player.toggle();
          router.push('/player');
        }}
      >
        <Play size={18} fill={colors.cream} color={colors.cream} />
      </Circle>
    </View>
  );
}
