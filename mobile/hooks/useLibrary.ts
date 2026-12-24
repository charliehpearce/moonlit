import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { request } from '../lib/api';
import { auth } from '../lib/firebase';
import type { Library, Listener } from '../lib/types';

export const defaults: Listener = {
  updatedAt: '',
  progress: {},
  settings: {
    speed: 1,
    sleepDefault: 30,
    fadeOut: true,
    textSize: 'medium',
    highlight: true,
    bedtimeNudge: false,
    goodnightNote: true,
  },
};
export function cacheKey(uid: string) {
  return 'moonlit:' + auth.app.options.projectId + ':' + uid;
}
export function useLibrary(uid: string) {
  const [attempt, retry] = useState(0);
  const [result, setResult] = useState<{
    library: Library;
    state: Listener;
    dirty: boolean;
  } | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let alive = true;
    const key = cacheKey(uid);
    async function load() {
      setFailed(false);
      const [catalog, stored, synced] = await Promise.all([
        AsyncStorage.getItem(key + ':library'),
        AsyncStorage.getItem(key + ':state'),
        AsyncStorage.getItem(key + ':synced'),
      ]);
      let library: Library | null = catalog ? JSON.parse(catalog) : null;
      let state: Listener = stored ? JSON.parse(stored) : defaults;
      let dirty = !!state.updatedAt && synced !== state.updatedAt;
      try {
        const [fresh, remote] = await Promise.all([
          request<Library>('library', uid),
          request<Partial<Listener>>('state', uid),
        ]);
        library = fresh;
        if (
          remote.updatedAt &&
          remote.settings &&
          remote.progress &&
          remote.updatedAt > state.updatedAt
        )
          state = remote as Listener;
        dirty = !!state.updatedAt && state.updatedAt !== (remote.updatedAt ?? '');
        if (alive && !dirty && state.updatedAt)
          await AsyncStorage.multiSet([
            [key + ':state', JSON.stringify(state)],
            [key + ':synced', state.updatedAt],
          ]);
        if (alive) await AsyncStorage.setItem(key + ':library', JSON.stringify(library));
      } catch (e) {
        if (e instanceof Error && ['401', '403', '404'].includes(e.message)) throw e;
      }
      if (!library?.stories.length) throw new Error('No library');
      if (alive) setResult({ library, state, dirty });
    }
    load().catch(() => {
      if (alive) setFailed(true);
    });
    return () => {
      alive = false;
    };
  }, [uid, attempt]);
  const library = result?.library;
  useEffect(() => {
    if (!library) return;
    let alive = true;
    let busy = false;
    async function refresh() {
      if (busy || AppState.currentState !== 'active') return;
      busy = true;
      try {
        const fresh = await request<Library>('library', uid);
        if (alive && fresh.stories.length && JSON.stringify(fresh) !== JSON.stringify(library)) {
          setResult((previous) => previous && { ...previous, library: fresh });
          await AsyncStorage.setItem(cacheKey(uid) + ':library', JSON.stringify(fresh));
        }
      } catch (error) {
        if (alive && error instanceof Error && ['401', '403', '404'].includes(error.message)) {
          setFailed(true);
          setResult(null);
          await AsyncStorage.removeItem(cacheKey(uid) + ':library').catch(() => {});
        }
      } finally {
        busy = false;
      }
    }
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refresh();
    });
    const timer = setInterval(refresh, 60000);
    return () => {
      alive = false;
      listener.remove();
      clearInterval(timer);
    };
  }, [library, uid]);
  return { result, failed, retry: () => retry((v) => v + 1) };
}
