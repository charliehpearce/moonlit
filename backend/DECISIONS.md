# Moonlit backend decisions

## Data ownership

- Each customer gets a separate published edition keyed by Firebase project and verified UID. Requests cannot supply a different UID. Live requests never fall back to the shared demo library. Setting `LISTENER_UID` additionally restricts access to one UID for private deployments.
- A reusable base manifest holds the story text and structure. A customer override file can change narration metadata, timings, artwork and finished audio. Publishing materializes the combined catalog as one PostgreSQL snapshot for that customer. This duplicates some story text across customers but keeps prior editions stable when the source changes. Republish each affected customer to roll out edits.
- The migration keeps existing shared catalogs and adds a separate edition table. Only the local Auth Emulator with local storage can read the old shared demo catalog. Any existing live catalog needs republishing under the customer's UID.
- PostgreSQL owns the published catalog, chapter order, transcript timestamps, object keys and per-account listening state. Catalog JSONB lets one transaction replace this small ordered collection. State is a complete JSON snapshot per Firebase project and UID. The latest validated UTC device timestamp wins. Stale writes return the newer snapshot for reconciliation. Simultaneous editing on multiple devices has no conflict resolution.
- Redis remains a disposable cache for the existing account lookup. The library and state routes work directly against PostgreSQL.
- The publisher and URL endpoint share an ObjectStore interface for immutable uploads and short-lived downloads. Live media goes in a private GCS bucket. No audio creation service runs here. Supply MP3s and timestamps manually. A null chapter audioUrl permits publishing a draft for browsing.
- The API signs only media fields of the current catalog. V4 GET URLs last one hour to permit byte-range requests during playback. Treat URLs as bearer secrets. Do not log or persist them. A URL issued before a republish can still work until expiry, and device downloads can outlive a URL.
- GCS object keys follow `media/<customer>/<storyId>/<digest>.<extension>`. The customer component hashes Firebase project ID, a zero byte and UID with SHA-256. The digest hashes file contents with SHA-256. Global art and optional goodnight clips use the reserved `_library` scope. Keep story IDs to letters, digits, underscores and hyphens. The API checks both namespace and catalog membership before signing. Replacing an MP3 or illustration changes its cache key. Unchanged objects can be reused across covers and screens. Publishing uses create-only writes and retains old objects. Interrupted imports may leave unreferenced objects, so review unused objects separately before deleting any.
- Local development follows the storage boundary in humanhuman with a filesystem stand-in. Only demo-storybook with the Auth Emulator can use this path. Signed demo links support byte ranges and expire on server restart. Use a single local API worker with test content. Never expose the emulator to the public internet.

## Publishing from the backend directory

Use the repository sample as the manifest template. Keep all referenced files under the media directory. Paths must point to nonempty files. Image extensions can be png, jpg, jpeg or webp. Supply a chapter's `audioUrl` as a relative path such as `audio/fox-moon-01.mp3` and optionally set top-level `goodnightAudio` the same way. Supply the actual duration in seconds and non-overlapping sentence times within that duration. Keep story and chapter IDs stable when updating files to preserve listening history. The importer validates the manifest and filenames. It does not decode media or compute timings.

Run after the database is ready. Keep credentials and personal MP3s outside source control. With an existing local .env file, add the local storage variables from .env.example.

```sh
uv sync --locked
uv run alembic upgrade head
uv run --env-file .env python -m app.modules.library.publish ../sample/library.json ../sample
uv run --env-file .env uvicorn app.api.app:app
```

For the local demo set `FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099`, `FIREBASE_PROJECT_ID=demo-storybook` and `STORAGE_BACKEND=local`. The default `LOCAL_MEDIA_ORIGIN=http://127.0.0.1:8000` works from the iOS simulator. A physical phone needs an API origin it can reach.

## Customer editions

Keep base files and finished customer assets under one private media root for each publish. Pass an explicit Firebase UID. A customer override JSON can supply any subset of the following fields. The keys under stories and chapters are existing IDs from the base manifest. Unknown IDs fail validation. Omitted fields inherit the base values, so keep customer-specific content out of the base. If audio length changes, supply updated durationSec and transcript timestamps alongside audioUrl.

```json
{
  "narrator": "Charlie",
  "goodnightAudio": "audio/goodnight.mp3",
  "stories": {
    "fox-moon": {
      "heroImage": "images/fox-night.webp",
      "coverImage": "images/fox-cover.webp",
      "playerImage": "images/fox-player.webp",
      "chapters": {
        "fox-moon-01": { "audioUrl": "audio/fox-moon-01.mp3" }
      }
    }
  }
}
```

```sh
uv run --env-file .env python -m app.modules.library.publish \
  ../sample/library.json /private/path/to/media \
  --uid "$CUSTOMER_UID" --overrides /private/path/to/edition.json
```

For live publishing and serving, remove the emulator variable from both the environment and .env, set the real Firebase project, database and Redis connection settings, `STORAGE_BACKEND=gcs` and `GCS_BUCKET` (bucket name only). Keep public access disabled. Give the publisher object creation access and the signing identity object read access. Use Application Default Credentials. For keyless signing set `GCS_SIGNER_EMAIL` to the signing service account, enable IAM Service Account Credentials API, and allow the API runtime to sign blobs on that account. Alternatively leave the email blank with signing-capable service account credentials. Use HTTPS and a dedicated private bucket. Publish separately in each environment.

## QA

Verified migration and Alembic schema consistency with local PostgreSQL, Ruff lint and formatting, ty, and pytest against PostgreSQL, Redis and the Firebase Auth Emulator. Coverage includes customer-specific artwork and audio, denial of cross-customer signing and publication, account isolation, missing credentials, malformed manifests, object key changes, duplicate content, unknown keys, expired and tampered demo links, byte-range responses and state replacement. Cloud SDK calls were mocked. A live bucket, IAM signing permissions and actual narrator files still need deployment verification.
