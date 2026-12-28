import { ScrollView, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { Moon, SlidersHorizontal } from 'lucide-react-native';
import { Label, Circle, colors, row, between } from '@storybook-app/shared-ui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useMoonlit } from '../../hooks/useMoonlit';
import WelcomeScene from '../WelcomeScene';
import ContinueCard from '../library/ContinueCard';
import SectionHeading from '../library/SectionHeading';
import ShelfCard from '../library/ShelfCard';

export default function Home() {
  const { library, player } = useMoonlit();
  const { top, bottom } = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const artworkHeight = Math.max(top + 230, Math.min(width * 0.76, 380));
  const shelf = library.stories.filter((story) => story.id !== player.story.id);
  const columns = Math.max(2, Math.floor((width - 30) / 170));
  const cardWidth = Math.floor((width - 30) / columns) - 14;
  return (
    <ScrollView
      contentInsetAdjustmentBehavior="never"
      contentContainerStyle={{ paddingBottom: bottom + 20 }}
    >
      <View style={{ minHeight: artworkHeight, paddingTop: top, paddingBottom: 68 }}>
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0 }}>
          <WelcomeScene height={artworkHeight} libraryHeader />
        </View>
        <View style={[between, { paddingLeft: 30, paddingRight: 10 }]}>
          <View style={[row, { gap: 8 }]}>
            <Moon fill={colors.cream} color={colors.cream} size={27} strokeWidth={1} />
            <Label face="title" size={25}>moonlit</Label>
          </View>
          <Circle label="Settings" background={colors.clear} onPress={() => router.push('/settings')}>
            <SlidersHorizontal size={22} color={colors.ink} />
          </Circle>
        </View>
        <Label
          face="title"
          size={Math.min(36, width * 0.086)}
          style={{ marginTop: 18, marginHorizontal: 28, lineHeight: Math.min(38, width * 0.095) }}
        >
          {'Stories in a voice\nyou know.'}
        </Label>
      </View>
      <View style={{ paddingHorizontal: 22 }}>
        <SectionHeading>Continue listening</SectionHeading>
        <ContinueCard />
        <SectionHeading>Your shelf</SectionHeading>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 14, rowGap: 24 }}>
          {[...shelf, player.story].map((story) => (
            <ShelfCard key={story.id} story={story} width={cardWidth} />
          ))}
        </View>
      </View>
    </ScrollView>
  );
}
