import { mediaUrl } from '../lib/api';
import { ArtworkCache } from '../lib/artwork';
import { useMotion } from '../hooks/useMotion';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { scheduleNudge } from '../lib/nudge';
import { Stack, router, usePathname } from 'expo-router';
import { colors } from '@storybook-app/shared-ui';
import { useListener } from '../hooks/useListener';
import { Moonlit } from '../hooks/useMoonlit';
import { usePlayback } from '../lib/usePlayback';
import type { Listener, Library } from '../lib/types';
export default function LibraryProvider({
  library,
  state,
  dirty,
  uid,
}: {
  library: Library;
  state: Listener;
  dirty: boolean;
  uid: string;
}) {
  const [artwork] = useState(() => new ArtworkCache(mediaUrl));
  const motion = useMotion();
  const path = usePathname();
  const listener = useListener(uid, state, dirty);
  useEffect(() => {
    void scheduleNudge(state.settings.bedtimeNudge, false).catch(() => {});
    return () => {
      void scheduleNudge(false).catch(() => {});
    };
  }, [state.settings.bedtimeNudge]);
  const player = usePlayback(library, listener.settings, listener.progress, listener.save, () =>
    router.replace('/goodnight')
  );
  return (
    <Moonlit.Provider
      value={{ ...listener, library, player, artwork, reducedMotion: motion.reduced }}
    >
      <StatusBar style={path === '/story' || path === '/goodnight' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: motion.slide,
          contentStyle: { backgroundColor: colors.paper },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen
          name="story"
          options={({ route }) => ({
            ...motion.scene(route.params),
            contentStyle: { backgroundColor: colors.accent },
          })}
        />
        <Stack.Screen
          name="player"
          options={({ route }) => ({
            ...motion.scene(route.params),
            contentStyle: { backgroundColor: colors.player },
          })}
        />
        <Stack.Screen
          name="read"
          options={{
            ...motion.read,
            contentStyle: { backgroundColor: colors.reading },
          }}
        />
        <Stack.Screen
          name="goodnight"
          options={{
            gestureEnabled: false,
            ...motion.goodnight,
            contentStyle: { backgroundColor: colors.night },
          }}
        />
      </Stack>
    </Moonlit.Provider>
  );
}
