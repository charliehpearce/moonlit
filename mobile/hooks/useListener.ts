import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState, useRef, useCallback } from 'react';
import { request } from '../lib/api';
import type { Listener, Settings, Progress } from '../lib/types';
import { cacheKey } from './useLibrary';

type Result = { status: 'ok' } | { status: 'stale'; state: Listener };

export function useListener(uid: string, initial: Listener, dirty: boolean) {
  const [state, set] = useState(initial);
  const current = useRef(initial);
  const pending = useRef<Listener | null>(dirty ? initial : null);
  const saving = useRef(false);
  const key = cacheKey(uid);
  const flush = useCallback(async () => {
    if (saving.current) return;
    saving.current = true;
    try {
      while (pending.current) {
        const snapshot = pending.current;
        const result = await request<Result>('state', uid, snapshot);
        if (result.status === 'stale' && current.current.updatedAt < result.state.updatedAt) {
          current.current = result.state;
          set(result.state);
          pending.current = null;
          await AsyncStorage.multiSet([
            [key + ':state', JSON.stringify(result.state)],
            [key + ':synced', result.state.updatedAt],
          ]);
        } else {
          await AsyncStorage.setItem(key + ':synced', snapshot.updatedAt);
          if (snapshot === pending.current) pending.current = null;
        }
      }
    } catch {
      // Keep the most recent device snapshot queued while offline.
    } finally {
      saving.current = false;
    }
  }, [uid, key]);
  useEffect(() => {
    void flush();
    const retry = setInterval(flush, 30000);
    return () => clearInterval(retry);
  }, [flush]);
  function checkpoint(change: Partial<Listener>) {
    const snapshot = { ...current.current, ...change, updatedAt: new Date().toISOString() };
    current.current = snapshot;
    pending.current = snapshot;
    // The audio session can issue its last checkpoint during provider cleanup.
    // Persist it here even when no subsequent React render will run.
    void AsyncStorage.setItem(key + ':state', JSON.stringify(snapshot)).catch(() =>
      console.warn('Cannot save listening state')
    );
    set(snapshot);
    void flush();
  }
  const update = (change: Partial<Settings>) =>
    checkpoint({ settings: { ...current.current.settings, ...change } });
  const save = (p: Progress) =>
    checkpoint({ progress: { ...current.current.progress, [p.storyId]: p } });
  return { ...state, update, save };
}
