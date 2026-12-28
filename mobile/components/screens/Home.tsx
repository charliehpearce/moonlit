import { ScrollView, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { SlidersHorizontal } from 'lucide-react-native';
import { Label, Circle, colors } from '@storybook-app/shared-ui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useMoonlit } from '../../hooks/useMoonlit';
import Artwork from '../Artwork';
import ContinueCard from '../library/ContinueCard';
import ShelfCard from '../library/ShelfCard';

export default function Home() {
  const { library, player } = useMoonlit();
  const { top, bottom } = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const artworkHeight = Math.max(300, Math.min(width * 0.75, 350));
  const shelf = library.stories.filter((story) => story.id !== player.story.id);
  return (
    <ScrollView
      contentInsetAdjustmentBehavior="never"
      contentContainerStyle={{ paddingBottom: bottom + 20 }}
    >
      <Artwork asset={library.homeImage} height={artworkHeight} blend={colors.paper} fade={24} />
      <View
        style={{ position: 'absolute', top: top + 16, left: 20, right: 20, flexDirection: 'row' }}
      >
        <View style={{ flex: 1, paddingTop: 12 }}>
          <Label face="title" size={Math.min(30, width * 0.078)} style={{ lineHeight: 35, maxWidth: 238 }}>
            Stories in a voice you know.
          </Label>
        </View>
        <Circle label="Settings" background={colors.glass} onPress={() => router.push('/settings')}>
          <SlidersHorizontal size={19} color={colors.ink} />
        </Circle>
      </View>
      <ContinueCard />
      <Label
        face="title"
        size={22}
        style={{ marginHorizontal: 20, marginTop: 28, marginBottom: 12 }}
      >
        Your shelf
      </Label>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}
      >
        {[...shelf, player.story].map((story) => (
          <ShelfCard key={story.id} story={story} />
        ))}
      </ScrollView>
    </ScrollView>
  );
}
