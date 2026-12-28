import { useEffect, useReducer, useState } from 'react';
import { AppState } from 'react-native';
import type { Library, Settings, Progress } from './types';
import { Session } from './playback/session';

export { downloadedBytes } from './playback/cache';

export function usePlayback(
  library: Library,
  settings: Settings,
  progress: Record<string, Progress>,
  save: (p: Progress) => void,
  onSleep: () => void
) {
  const inputs = { library, settings, progress, save, onSleep };
  const [session, setSession] = useState(() => new Session(inputs));
  // Fast Refresh can retain an instance of the previous Session class.
  // Replace it before publishing a snapshot with outdated player controls.
  if (!(session instanceof Session)) setSession(new Session(inputs));
  const snapshot = session.snapshot();
  const [, refresh] = useReducer((n: number) => n + 1, 0);
  useEffect(() => {
    session.updateInputs({ library, settings, progress, save, onSleep });
  }, [session, library, settings, progress, save, onSleep]);
  useEffect(() => session.reconcile(library), [session, library, snapshot.playing]);
  useEffect(() => session.subscribe(refresh), [session]);
  useEffect(() => session.applySettings(), [session, settings.speed, settings.fadeOut]);
  useEffect(() => {
    const listener = AppState.addEventListener('change', (state) => {
      if (state !== 'active' && session.snapshot().playing) session.persist(true);
    });
    return () => listener.remove();
  }, [session]);
  return snapshot;
}
