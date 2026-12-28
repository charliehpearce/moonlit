import { useEffect, useState, useRef } from 'react';
import { View, Animated, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Activity,
  AudioLines,
  Bell,
  CaseSensitive,
  Download,
  Gauge,
  Heart,
  Highlighter,
  Moon,
} from 'lucide-react-native';
import { Label, colors, row, center } from '@storybook-app/shared-ui';
import { useMoonlit } from '../../hooks/useMoonlit';
import { duration, minutes, sizes, speeds, timers } from '../../lib/format';
import { downloadedBytes } from '../../lib/usePlayback';
import { scheduleNudge } from '../../lib/nudge';
import Artwork from '../Artwork';
import Back from '../Back';
import ChoiceRow from '../settings/ChoiceRow';
import SettingRow from '../settings/SettingRow';
import Section from '../settings/Section';
import Account from './account';

export default function Settings() {
  const { library, settings: s, update } = useMoonlit();
  const { top, bottom } = useSafeAreaInsets();
  const scrollY = useRef(new Animated.Value(0)).current;
  const [bytes, set] = useState(0);
  useEffect(() => {
    const refresh = () =>
      downloadedBytes()
        .then(set)
        .catch(() => {});
    refresh();
    const id = setInterval(refresh, 5000);
    return () => clearInterval(id);
  }, []);
  const total = library.stories.reduce((sum, story) => sum + duration(story), 0);
  async function nudge() {
    const enabled = !s.bedtimeNudge;
    update({ bedtimeNudge: enabled });
    if (!(await scheduleNudge(enabled).catch(() => false)))
      Alert.alert('Preference saved', 'Check notification permissions to use bedtime reminders.');
  }
  return (
    <View style={{ flex: 1 }}>
      <Animated.ScrollView
        contentContainerStyle={{ paddingBottom: bottom + 16 }}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
          useNativeDriver: true,
        })}
        scrollEventThrottle={16}
      >
        <Artwork asset={library.settingsImage} height={220} blend={colors.paper} />
        <View style={{ position: 'absolute', top, left: 20, gap: 10 }}>
          <Back glass />
          <Label face="title" size={32}>
            Settings
          </Label>
        </View>
        <View style={{ marginHorizontal: 19, marginTop: -28 }}>
          <View
            style={[row, { backgroundColor: colors.ink, padding: 13, gap: 13, borderRadius: 20 }]}
          >
            <View
              style={[
                center,
                { width: 42, height: 42, borderRadius: 22, backgroundColor: colors.cream },
              ]}
            >
              <AudioLines size={20} color={colors.ink} />
            </View>
            <View style={{ gap: 2, flex: 1 }}>
              <Label face="title" size={16} color={colors.cream}>
                Your library
              </Label>
              <Label size={13} color={colors.pale}>
                {library.stories.length} stories · {minutes(total)} of {library.narrator}
              </Label>
            </View>
          </View>
          <Section title="Listening">
            <ChoiceRow
              icon={Gauge}
              label="Playback speed"
              value={s.speed}
              options={speeds}
              format={(speed) => speed.toFixed(1) + '×'}
              onSelect={(speed) => update({ speed })}
            />
            <ChoiceRow
              icon={Moon}
              label="Sleep timer"
              value={s.sleepDefault}
              options={timers}
              format={(timer) =>
                timer === 'end' ? 'End of chapter' : timer ? timer + ' min' : 'Off'
              }
              onSelect={(sleepDefault) => update({ sleepDefault })}
            />
            <SettingRow
              last
              icon={Activity}
              label="Fade out at the end"
              value={s.fadeOut}
              onPress={() => update({ fadeOut: !s.fadeOut })}
            />
          </Section>
          <Section title="Reading">
            <ChoiceRow
              icon={CaseSensitive}
              label="Text size"
              value={s.textSize}
              options={sizes}
              format={(textSize) => textSize[0].toUpperCase() + textSize.slice(1)}
              onSelect={(textSize) => update({ textSize })}
            />
            <SettingRow
              last
              icon={Highlighter}
              label="Highlight as I listen"
              value={s.highlight}
              onPress={() => update({ highlight: !s.highlight })}
            />
          </Section>
          <Section title="Bedtime">
            <SettingRow
              icon={Bell}
              label="Nudge me at 22:30"
              value={s.bedtimeNudge}
              onPress={nudge}
            />
            <SettingRow
              last
              icon={Heart}
              label="Goodnight note at the end"
              value={s.goodnightNote}
              onPress={() => update({ goodnightNote: !s.goodnightNote })}
            />
          </Section>
          <Section title="Storage">
            <SettingRow
              last
              icon={Download}
              label="Downloads"
              value={
                bytes > 0 && bytes < 1000000
                  ? Math.ceil(bytes / 1000) + ' KB'
                  : Math.round(bytes / 1000000) + ' MB'
              }
            />
          </Section>
          <Account />
        </View>
      </Animated.ScrollView>
      <Animated.View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: top,
          backgroundColor: colors.paper,
          opacity: scrollY.interpolate({
            inputRange: [0, 12],
            outputRange: [0, 1],
            extrapolate: 'clamp',
          }),
        }}
      />
    </View>
  );
}
