import { memo, Fragment, useRef, type RefObject } from 'react';
import { Text, View } from 'react-native';
import { Label, colors } from '@storybook-app/shared-ui';
import type { Sentence } from '../../lib/types';

interface Props {
  sentences: Sentence[];
  readCount: number;
  active?: Sentence;
  size: number;
  seek: (seconds: number) => void;
  positions: RefObject<Map<number, number>>;
}

function Paragraph({ sentences, active, readCount, size, seek, positions }: Props) {
  const origin = useRef(0);
  const offsets = useRef(new Map<number, number>()).current;
  function record() {
    for (const s of sentences) positions.current.set(s.start, origin.current + (offsets.get(s.start) ?? 0));
  }
  return (
    <View
      onLayout={(e) => {
        origin.current = e.nativeEvent.layout.y;
        record();
      }}
      style={{ marginBottom: 16 }}
    >
      <Label
        face="book"
        size={size}
        style={{ lineHeight: size * 1.65 }}
        onTextLayout={(event) => {
          const lines = event.nativeEvent.lines;
          let index = 0,
            char = 0,
            limit = 0;
          for (const line of lines) {
            limit += line.text.length;

            while (index < sentences.length && char < limit) {
              const sentence = sentences[index++];
              offsets.set(sentence.start, line.y);
              char += sentence.text.length + 1;
            }
          }
          record();
        }}
      >
        {sentences.map((s, i) => (
          <Fragment key={s.start}>
            {i ? ' ' : ''}
            <Text
              accessibilityRole="button"
              onPress={() => seek(s.start)}
              style={{
                color: s === active || i < readCount ? colors.ink : colors.future,
                backgroundColor: s === active ? colors.highlight : colors.clear,
              }}
            >
              {s.text}
            </Text>
          </Fragment>
        ))}
      </Label>
    </View>
  );
}
export default memo(Paragraph);
