import type { ArtworkCache } from '../lib/artwork';
import { createContext, useContext } from 'react';
import type { Library } from '../lib/types';
import type { usePlayback } from '../lib/usePlayback';
import type { useListener } from './useListener';
type Value = ReturnType<typeof useListener> & {
  artwork: ArtworkCache;
  reducedMotion: boolean;
  library: Library;
  player: ReturnType<typeof usePlayback>;
};
export const Moonlit = createContext<Value | null>(null);
export function useMoonlit() {
  const context = useContext(Moonlit);
  if (!context) throw new Error('Library unavailable');
  return context;
}
