import { Pressable, View } from 'react-native';
import { Check } from 'lucide-react-native';
import { Label, row, center, colors } from '@storybook-app/shared-ui';
import type { Chapter } from '../../lib/types';
import { time } from '../../lib/format';
type Props = { chapter: Chapter; heard: boolean; next: boolean; onPress: () => void };
export default function ChapterRow({ chapter, heard, next, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[row, { minHeight: 58, gap: 12, borderBottomWidth: 1, borderColor: colors.soft }]}
    >
      <View
        style={[
          center,
          {
            borderRadius: 16,
            width: 30,
            height: 30,
            backgroundColor: next ? colors.cream : heard ? colors.soft : colors.clear,
            borderWidth: 1,
            borderColor: colors.soft,
          },
        ]}
      >
        {heard ? (
          <Check size={16} color={colors.pale} />
        ) : (
          <Label face="bold" size={13} color={next ? colors.ink : colors.cream}>
            {chapter.number}
          </Label>
        )}
      </View>
      <Label
        face={next ? 'bold' : 'regular'}
        color={heard ? colors.pale : colors.cream}
        style={{ flex: 1 }}
      >
        {chapter.title}
      </Label>
      <Label size={12} color={colors.pale}>
        {heard ? 'Heard' : (next ? 'Up next · ' : '') + time(chapter.durationSec)}
      </Label>
    </Pressable>
  );
}
