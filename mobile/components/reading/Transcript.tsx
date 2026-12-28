import { useEffect, useRef, useState, useMemo, type ComponentRef } from 'react';
import { ScrollView } from 'react-native';
import { Label, colors } from '@storybook-app/shared-ui';
import { useMoonlit } from '../../hooks/useMoonlit';
import Paragraph from './Paragraph';
import type { Sentence } from '../../lib/types';
export default function Transcript() {
  const { player, settings } = useMoonlit();
  const { chapter, position } = player;
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [manual, setManual] = useState(false);
  const [height, setHeight] = useState(0);
  const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const y = useRef(new Map<number, number>());
  const size = { small: 16, medium: 18, large: 22 }[settings.textSize];
  const paragraphs = useMemo(() => {
    const groups: Sentence[][] = [];
    for (const sentence of chapter.transcript) {
      const last = groups[groups.length - 1];
      if (!last || last[0].paragraph !== sentence.paragraph) groups.push([sentence]);
      else last.push(sentence);
    }
    return groups;
  }, [chapter]);
  const active = chapter.transcript.find((s) => position >= s.start && position < s.end);
  useEffect(() => () => clearTimeout(timeout.current), []);
  useEffect(() => {
    if (!player.playing || !active || manual || !height) return;
    const timer = setTimeout(() => {
      const offset = y.current.get(active.start);
      if (offset !== undefined)
        scroll.current?.scrollTo({ y: Math.max(0, offset - height * 0.3), animated: true });
    }, 80);
    return () => clearTimeout(timer);
  }, [active, manual, height, size, player.playing]);
  function delay() {
    clearTimeout(timeout.current);
    setManual(true);
    timeout.current = setTimeout(() => setManual(false), 5000);
  }
  return (
    <ScrollView
      ref={scroll}
      onLayout={(e) => setHeight(e.nativeEvent.layout.height)}
      onScrollBeginDrag={delay}
      onScrollEndDrag={delay}
      contentContainerStyle={{
        paddingHorizontal: 24,
        paddingTop: 24,
        paddingBottom: height * 0.55,
      }}
    >
      <Label caps size={12} color={colors.muted}>
        Chapter {chapter.number}
      </Label>
      <Label face="title" size={28} style={{ lineHeight: 32, marginTop: 8, marginBottom: 18 }}>
        {chapter.title}
      </Label>
      {!paragraphs.length && <Label>Read-along text isn’t available for this chapter.</Label>}
      {paragraphs.map((sentences) => {
        const first = sentences[0];
        const last = sentences[sentences.length - 1];
        const readCount =
          position < first.start
            ? 0
            : position >= last.start
            ? sentences.length
            : sentences.findIndex((s) => s.start > position);
        return (
          <Paragraph
            key={first.start}
            sentences={sentences}
            readCount={readCount}
            active={
              settings.highlight &&
              active &&
              active.start >= first.start &&
              active.start <= last.start
                ? active
                : undefined
            }
            seek={player.seek}
            size={size}
            positions={y}
          />
        );
      })}
    </ScrollView>
  );
}
