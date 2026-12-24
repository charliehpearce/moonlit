import { ScrollView, View } from 'react-native';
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
  const shelf = library.stories.filter((story) => story.id !== player.story.id);
  return (
    <ScrollView
      contentInsetAdjustmentBehavior="never"
      contentContainerStyle={{ paddingBottom: bottom + 20 }}
    >
      <Artwork asset={library.homeImage} height={300} blend={colors.paper} fade={44} />
      <View
        style={{ position: 'absolute', top: top + 8, left: 24, right: 20, flexDirection: 'row' }}
      >
        <View style={{ flex: 1, gap: 6 }}>
          <Label caps size={13}>
            Goodnight, love
          </Label>
          <Label face="title" size={30} style={{ lineHeight: 34, maxWidth: 266 }}>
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
