import { Pressable, View, useWindowDimensions } from 'react-native';
import { Play } from 'lucide-react-native';
import { router } from 'expo-router';
import { Label, Circle, Meter, colors, row } from '@storybook-app/shared-ui';
import { useMoonlit } from '../../hooks/useMoonlit';
import Artwork from '../Artwork';
export default function ContinueCard() {
  const { player, artwork } = useMoonlit();
  const { story, chapter, duration, position } = player;
  const { width } = useWindowDimensions();
  const side = Math.min(92, width * 0.235);
  return (
    <View style={[row, { gap: 14, marginBottom: 30 }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={story.title}
        onPressIn={() => artwork.warm(story.playerImage)}
        onPress={() => router.push('/player')}
        style={[row, { gap: 14, flex: 1 }]}
      >
        <Artwork asset={story.coverImage} height={side} width={side} radius={12} top />
        <View style={{ flex: 1, gap: 6 }}>
          <Label size={width < 370 ? 17 : 20} face="title" numberOfLines={3}>
            {story.title}
          </Label>
          <Label size={14} color={colors.muted}>
            Chapter {chapter.number} · {Math.max(0, Math.ceil((duration - position) / 60))} min left
          </Label>
          <View style={[row, { marginTop: 4 }]}>
            <Meter fraction={duration ? position / duration : 0} />
          </View>
        </View>
      </Pressable>
      <Circle
        label="Continue listening"
        onPressIn={() => artwork.warm(story.playerImage)}
        background={colors.button}
        size={40}
        hitSlop={4}
        onPress={() => {
          if (!player.playing) player.toggle();
          router.push('/player');
        }}
      >
        <Play size={18} fill={colors.night} color={colors.night} />
      </Circle>
    </View>
  );
}
