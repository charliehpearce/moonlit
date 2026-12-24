# Playback decisions

- A single playback session belongs to the authenticated listener and outlives navigation between screens. Mount it once the library and listener state are loaded. Remount it on an account change.
- The app accepts finished MP3s only. A chapter with a null audio key keeps its text and allows manual reading and sentence seeking. It never simulates playback or completion.
- A first play streams a one-hour signed URL through Expo Audio and downloads a separate copy in parallel. This can transfer the file twice on the first listen. Later plays use the local MP3 without contacting the signing service. After 50 minutes, resuming from the UI reopens the source to avoid a stale URL.
- The OS cache isolates Firebase projects and listener UIDs. It uses only the immutable content hash and extension as the filename. Signing accepts a scoped story or library path and the default emulator catalog’s shorter path. A temporary download moves into place only after completion. The OS can reclaim space, so offline replay depends on the cached copy still being present. Downloads counts completed MP3s only.
- Playback reports position every 150 ms and requests zero seek tolerance for read-along. Native duration takes precedence when available. Previous restarts at three seconds or later. Playing through the end advances until the last chapter. Tapping a specific chapter always starts at zero.
- Save progress every five seconds during playback, upon reaching 95%, and at pauses, seeks, chapter transitions, backgrounding, timer expiry and cleanup. An abrupt OS process kill may lose changes since the most recent checkpoint.
- The sleep timer starts on a tap with the configured preset, using 15 minutes if the preference is off. Additional taps cycle through all other choices before returning to off. Minute timers use wall time even during pauses. End of chapter uses native completion. Fade scales the final 30 seconds of listening time by playback speed for chapter timers. Keep listening cancels a pending or playing goodnight clip.
- Background playback uses the platform audio session and lock-screen controls. The JS timer checks elapsed wall time when running, so OS suspension may delay its actions. A device build with finished audio is needed to validate actual lock-screen behavior, timing accuracy, offline playback and interruptions.

## Verification

Run `bun test mobile/lib/playback` from the repository root. Twenty-two tests cover player transitions, seek boundaries, progress, sleep, cache scope, failures and optional notes using mocked native modules. No narration was generated. The playback service uses `mediaUrl(key)` from `mobile/lib/api.ts` to resolve a signed URL for an authenticated request.
