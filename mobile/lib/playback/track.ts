import {
  createAudioPlayer,
  setAudioModeAsync,
  type AudioStatus,
  type AudioMetadata,
} from 'expo-audio';
import { audioSource } from './cache';

export async function openTrack(
  key: string,
  signal: AbortSignal,
  status: (event: AudioStatus) => void,
  metadata?: AudioMetadata,
) {
  const [source] = await Promise.all([
    audioSource(key),
    setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: 'doNotMix',
    }),
  ]);
  if (signal.aborted) return;
  const player = createAudioPlayer(source, { updateInterval: 150 });
  let lockScreenActive = false;
  await new Promise<void>((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Audio load timeout')), 20000);
    let ready = false;
    function onStatus(event: AudioStatus) {
      if (signal.aborted) return;
      if (ready) status(event);
      else if (event.isLoaded && event.playbackState !== 'buffering') {
        clearTimeout(timeout);
        ready = true;
        resolve();
      } else if (event.playbackState === 'failed') reject(new Error('Audio load failed'));
    }
    const subscription = player.addListener('playbackStatusUpdate', onStatus);
    signal.addEventListener(
      'abort',
      () => {
        clearTimeout(timeout);
        subscription.remove();
        player.pause();
        if (lockScreenActive) player.clearLockScreenControls();
        player.remove();
        player.release();
        resolve();
      },
      { once: true },
    );
    onStatus(player.currentStatus);
  });
  if (signal.aborted) return;
  if (metadata) {
    try {
      player.setActiveForLockScreen(true, metadata, {
        showSeekBackward: true,
        showSeekForward: true,
      });
      lockScreenActive = true;
    } catch {
      // Foreground audio should still work when the host lacks remote controls.
    }
  }
  return player;
}
