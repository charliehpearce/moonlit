# Moonlit

Private bedtime stories for iPhone 15 Pro and Android. The Expo app reads a customer-specific library from FastAPI. PostgreSQL stores catalogs and listener state. Private GCS objects hold artwork and finished MP3s. Devices fetch them with signed URLs.

Read [the decision log](docs/DECISIONS.md) and [publishing guide](backend/DECISIONS.md) for customer overrides and production setup. The four-story demo contains artwork and reading previews. Add finished MP3 files before testing narration. Use a native build to verify background controls and notifications.

Firebase handles sign-in. PostgreSQL stores
one account per Firebase project and user ID. Redis caches the account UUID for
five minutes. Each request verifies the Firebase ID token before accessing Redis.

## Run locally

Install Python 3.12+, uv, Docker Compose, Node 24.3+ (24.x), Bun and the native
toolchain for your platform. Authentication uses the live Moonlit Firebase project.
The native Firebase modules require a development build. Start each terminal at the repository root.

**Terminal 1** — start PostgreSQL, Redis and the API.

Place the Admin service account in `backend/google-application-credentials.json`
with owner-only permissions. Keep it out of Git and mobile bundles.

```sh
cd backend
uv sync --locked
cp -n .env.example .env
docker compose up -d --wait
uv run alembic upgrade head
uv run --env-file .env python -m app.modules.library.publish ../sample/library.json ../sample
uv run --env-file .env uvicorn app.api.app:app --reload --no-access-log
```

**Terminal 2** — build and launch the app.

```sh
bun install --frozen-lockfile
cd mobile
bun run ios
# Or for Android
adb reverse tcp:8000 tcp:8000
bun run android
```

Use `bun start` after installing the native build. Rebuild after native dependency
or configuration changes. The debug app defaults to the API on 127.0.0.1:8000.
For physical devices or releases set `EXPO_PUBLIC_API_URL` in `mobile/.env` to
the HTTPS API origin without a trailing slash. Restart Metro. Local media URLs
must use an origin reachable from the device.

## Project layout

- `mobile/app` owns navigation. Screens live in `mobile/components/screens`.
- `packages/shared-ui` and `packages/tailwind-preset` hold reusable controls and colours.
- `backend/app/api` owns startup, shutdown and health checks.
- `backend/app/modules/accounts` verifies tokens and resolves accounts.
- `backend/app/infrastructure/database` holds async SQLAlchemy sessions, models and Alembic migrations.

Middleware requires a Firebase bearer token on every new route by default.
Use `Depends(current_uid)` to read the verified UID. Keep resource-specific
authorization in the handler or its dependencies.

Only `GET /health` and `GET /ready` are public. Both handlers opt out with
`@public_auth` directly below the route decorator. Docs and the
OpenAPI schema require authentication. Local
demo downloads use `@signed_media_auth` and verify a signed URL instead.

`PUT /api/me` returns the current user's account, creating it on first use.
If Redis fails, account lookups continue through PostgreSQL.

After a model change, run `uv run alembic revision --autogenerate -m "describe change"`
from `backend/`. Review the migration and run `uv run alembic upgrade head`.

## Phone sign-in

The native clients use `mobile/GoogleService-Info.plist` and `mobile/google-services.json`
for project `moonlit-68161`. Firebase Phone handles both first sign-in and returning
users. The API requires a verified ID token with `firebase.sign_in_provider` set to
`phone`. Existing editions follow the Firebase UID. The editable calling code defaults to
the device region. Pasting an international number with `+` replaces the prefix.

- Manage SMS destinations in Firebase Authentication settings. An empty allowlist blocks
  verification requests, including the test-number flow on this project. For
  `auth/operation-not-allowed`, check the Phone provider and the SMS region policy for
  the number’s calling code. Real SMS requires the Blaze plan.
- For iOS, upload the app's APNs key in Firebase Cloud Messaging for silent verification.
  The Auth plugin registers the reCAPTCHA return scheme for fallback verification.
  Debug builds in the iOS simulator use Firebase fictional numbers only, without reCAPTCHA.
  Test real SMS on a physical device. Firebase can still require reCAPTCHA if silent verification fails.
- For Android, register SHA-1 and SHA-256 for each signing certificate in Firebase.
  Local builds use `~/.android/debug.keystore`. Register the Play app signing certificate before release.
- For deployment use Application Default Credentials, the matching Firebase project,
  PostgreSQL and Redis URLs, HTTPS and private GCS storage. Local storage exposes
  the shared sample to authenticated listeners without an edition. Use sample content only.

## Checks

Run `bun test mobile/lib` for playback and caching tests, `bun run check` for ESLint and TypeScript and `bun run --cwd mobile export`
to bundle both platforms. For backend checks, keep the local services running.
Run the database creation command once per PostgreSQL volume.

```sh
cd backend
docker compose exec -T db createdb -U storybook storybook_test
uv run ruff check app tests
uv run ruff format --check app tests
uv run ty check app tests
(
  export DATABASE_URL=postgresql+asyncpg://storybook:local_dev@127.0.0.1:5432/storybook_test
  export REDIS_URL=redis://127.0.0.1:6379/1
  export FIREBASE_PROJECT_ID=storybook-test
  uv run alembic upgrade head
  uv run alembic check
  uv run python -m pytest
)
```

### iOS end-to-end test

Run the native app, Metro and local API with the sample published. Configure a
fictional phone number and verification code in Firebase Authentication for testing.
Set `TEST_PHONE` (including country code), `TEST_CODE` and `SIMULATOR_UDID` locally.
The flow checks sign-in, backend sync, session restoration and sign-out.

```sh
maestro --device "$SIMULATOR_UDID" test -e PHONE="$TEST_PHONE" -e CODE="$TEST_CODE" .maestro/auth.yaml
```
