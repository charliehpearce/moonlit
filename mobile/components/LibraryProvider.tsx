import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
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
    <Moonlit.Provider value={{ ...listener, library, player }}>
      <StatusBar style={path === '/story' || path === '/goodnight' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.paper } }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="story" />
        <Stack.Screen name="goodnight" options={{ gestureEnabled: false, animation: 'fade' }} />
      </Stack>
    </Moonlit.Provider>
  );
}
