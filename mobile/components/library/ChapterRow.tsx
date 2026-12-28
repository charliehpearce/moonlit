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
      accessibilityLabel={`${chapter.number}. ${chapter.title}, ${time(chapter.durationSec)}${heard ? ', heard' : next ? ', up next' : ''}`}
      onPress={onPress}
      style={[row, { minHeight: 49, gap: 12, borderBottomWidth: 1, borderColor: colors.line }]}
    >
      <View style={[center, { width: 24 }]}>
        {heard ? <Check size={16} color={colors.pale} /> : <Label size={15}>{chapter.number}</Label>}
      </View>
      <Label size={16} color={heard ? colors.pale : colors.cream} style={{ flex: 1 }}>
        {chapter.title}
      </Label>
      <Label size={14} color={colors.muted}>
        {time(chapter.durationSec)}
      </Label>
    </Pressable>
  );
}
