import { View, Pressable, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { Label, colors, center } from '@storybook-app/shared-ui';
import { useMoonlit } from '../../hooks/useMoonlit';
import Artwork from '../Artwork';
export default function Goodnight() {
  const { library, player } = useMoonlit();
  const { height } = useWindowDimensions();
  return (
    <View style={{ flex: 1, backgroundColor: colors.night }}>
      <Artwork asset={library.goodnightImage} height={height} />
      <View style={[center, { position: 'absolute', top: '49%', width: '100%', gap: 10 }]}>
        <Label size={40} face="book" color={colors.cream}>
          Goodnight
        </Label>
        <Label size={15} color={colors.pale} style={{ textAlign: 'center', lineHeight: 24 }}>
          The story will wait right here.{'\n'}Chapter {player.chapter.number} next time.
        </Label>
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          player.resume();
          router.dismissTo('/player');
        }}
        style={{
          position: 'absolute',
          bottom: 48,
          alignSelf: 'center',
          borderRadius: 30,
          borderColor: colors.soft,
          borderWidth: 1,
          paddingHorizontal: 22,
          paddingVertical: 14,
          backgroundColor: colors.shade,
        }}
      >
        <Label color={colors.pale}>Keep listening</Label>
      </Pressable>
    </View>
  );
}
