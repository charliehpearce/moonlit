# Moonlit implementation decisions

- Keep the existing Expo 54 and FastAPI workspaces, Firebase identity and migration history. Restrict the production library to the intended listener. Keep account management outside the six primary screens.
- Target iPhone 15 Pro at 393 × 852 points. Keep the original screenshots as visual references. Adapt the status area to native insets and allow scrolling on smaller screens.
- Follow humanhuman’s thin routes, feature components and shared controls. Keep palette values in the shared preset, typography in shared UI, and mobile-only API and playback logic outside screens.
- Prefer private Google Cloud Storage for every media type. PostgreSQL holds all durable structured content. Redis remains the existing disposable account cache. Keep device copies for offline replay and pending changes.
- Use the eight GPT-generated WebPs in sample/ as publishing inputs. Reuse hero art with different crops for shelf cards and most players while asset sizes are deferred. The fox has separate player art. Use distinct Home and Settings headers so the moon clears the controls. The app ships no catalog blobs. The sample narrator is Charlie, editable in one manifest field. Times, blurbs and text are previews. There is no supplied narration. Leave audio keys null until recorded MP3s and real timing are provided.
- Omit future links, Notes and the unspecified player overflow menu. Make all stories reachable from the shelf, including the current one. Keep access to reading previews when audio is absent.

## Media and identity

- The production adapter is GCS. The `ObjectStore` protocol follows the pattern in humanhuman. It exposes immutable upload and signed GET operations. The emulator has a separate local implementation. No vendor SDK or storage credential is required on the phone.
- Keep a base story manifest, then apply each customer's finished narration, timings and artwork at publish time. Voice processing is external. Each UID gets its own edition in PostgreSQL. Never accept a customer ID from the app to choose an edition. Sign only objects referenced in that edition.
- A one-hour URL allows byte ranges. The phone streams immediately and downloads a separate copy. First playback can transfer the audio twice. Later plays prefer the local copy. The OS can reclaim cache space. The catalog stores stable object keys, and images use those keys for disk caching.
- See [backend decisions and publishing instructions](../backend/DECISIONS.md) for GCS IAM, key structure, override format, deployment and cleanup. See [playback decisions](../mobile/lib/playback/DECISIONS.md) for native audio behavior and timer details.

## Device and sync

- Save bookmarks, listening position, heard chapters and preferences as one snapshot per Firebase project and UID. Persist locally at each checkpoint, including cleanup. Send only pending changes and retry every 30 seconds. PostgreSQL accepts validated snapshots and returns the current version if a delayed device write is stale. The latest device UTC timestamp wins. Concurrent editing and clock skew can still cause conflicts.
- Recheck the catalog on foreground and once per minute while active. Preserve a playing stream during updates. Adopt changed keys when paused. Reminders are off by default. Ask for permission on opt-in, restore an authorized reminder at sign-in and cancel it when signing out.
- Read-along uses publisher-provided sentence times, native line layout, memoized paragraphs and a five-second pause after manual scrolling. Paused audio and reading-only previews never pull the reader back automatically. A saved position inside a previously heard chapter takes precedence over the next unheard chapter.
- Keep the existing account controls below Storage in Settings. Use native safe areas and the native slider, whose thumb differs from the design on iOS 27. Preserve the repository slug and scheme and use com.opal.moonlit as the provisional app identifier.

## QA and review

The [six simulator captures](qa/) are from iPhone 15 Pro at 393 × 852 points, scaled for review. They are QA artifacts. The sample library has no narration. Goodnight and the Downloads checks used an existing silent fixture in an isolated test edition.

| Home | Story | Player |
| --- | --- | --- |
| ![Home](qa/home.png) | ![Story](qa/story.png) | ![Player](qa/player.png) |
| Read along | Goodnight | Settings |
| ![Read along](qa/read.png) | ![Goodnight](qa/goodnight.png) | ![Settings](qa/settings.png) |

- Registered a test account, checked the library, story, navigation, missing audio, speed and sleep presets, sentence seek and highlight. Fixed control backgrounds, illustration seams, header composition and status-bar integration after visual comparison.
- Exercised the signed object path with an existing 360-byte silent MP3 from Homebrew test fixtures. Verified end-of-chapter Goodnight, the file size in device cache and replay with the API stopped. Relaunched offline, checked artwork, position, speed and timer restoration, then verified the 17.8-second position and 1.2× speed in PostgreSQL after reconnection. Restored the preview edition. No fixture is shipped.
- Independent QA and two Codex reviews with GPT-6.3 Astra identified stale writes, reminder cleanup, paused reading jumps, chapter resume, authentication test navigation, snapshot validation, catalog refresh and final checkpoint persistence. Implemented corrections and regression coverage for chapter selection, refresh, malformed state and stale writes.
- Passed ESLint, TypeScript, 26 Bun tests, iOS and Android Expo exports, Ruff, ty and Alembic schema checks. The full backend suite passed 10 tests before final state validation. After Docker stopped responding, reran all seven library tests including the updated state endpoint on a fresh PostgreSQL 17 instance and Firebase emulator. All seven passed.
- Remaining verification needs live GCS credentials and a configured bucket, real narration and timings, physical-device lock-screen, notification, fade, latency and sync checks. The updated Maestro authentication flow was not run. Simulator interactions used AXe. Additional device widths and Android UI remain unverified.

## Screen transitions · 24 December 2026

[Watch the iPhone 15 Pro simulator preview](qa/transitions.mp4). It covers Home → Player → Read along, returning to Home and opening a story.

- Home pushes Story and Player with the platform slide. A native-driven 560 ms ease-out takes the incoming illustration from 108% to its resting size. The gradient, controls and text stay fixed relative to the new page. Returning to a mounted screen does not restart the zoom.
- Story and Player share a 320 ms dissolve when switching between them. A slide for this pair showed two copies of the same lighthouse side by side. Read along uses a quicker 220 ms dissolve. Goodnight uses a slower 650 ms fade. Native timing varies by platform.
- Use the already visible cover or hero as the temporary image while the destination loads. Begin warming the asset on touch-down. Match pending requests by immutable key and keep up to 12 recent source descriptors in memory per listener. Expo Image handles the disk cache. Signing and playback remain independent of navigation. This approach needs no intermediate artwork, extra publishing step or storage format.
- Reduce Motion disables stack animation, the illustration zoom and the artwork dissolve. The app starts with motion disabled until it knows the OS preference and listens for changes.
- Reviewed recordings frame by frame. Corrected a preview that could remain onscreen after the full illustration loaded. Verified both Home routes, the Read along toggle and Back on iOS. The final within-story dissolve and Reduce Motion policy have automated coverage. Android device behavior, OS-level Reduce Motion and the final within-story dissolve still need visual verification.
