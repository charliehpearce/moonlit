# Moonlit

Private bedtime stories for iPhone 15 Pro and Android. The Expo app reads a customer-specific library from FastAPI. PostgreSQL stores catalogs and listener state. Private GCS objects hold artwork and finished MP3s. Devices fetch them with signed URLs.

Read [the decision log](docs/DECISIONS.md) and [publishing guide](backend/DECISIONS.md) for customer overrides and production setup. The four-story demo contains artwork and reading previews. Add finished MP3 files before testing narration. Use a native build to verify background controls and notifications.

Firebase handles sign-in. PostgreSQL stores
one account per Firebase project and user ID. Redis caches the account UUID for
five minutes. Each request verifies the Firebase ID token before accessing Redis.

## Run locally

Install Python 3.12+, uv, Docker Compose, Node 24.3+ (24.x), Bun, the Firebase CLI and
Expo Go for SDK 58. Start each terminal at the repository root.

**Terminal 1** — start PostgreSQL, Redis and the API.

```sh
cd backend
uv sync --locked
cp -n .env.example .env
docker compose up -d --wait
uv run alembic upgrade head
STORAGE_BACKEND=local uv run --env-file .env python -m app.modules.library.publish ../sample/library.json ../sample
STORAGE_BACKEND=local uv run --env-file .env uvicorn app.api.app:app --reload --no-access-log
```

**Terminal 2** — start the local Firebase Auth Emulator.

```sh
bun install --frozen-lockfile
bun run auth
```

**Terminal 3** — run the mobile app. Press `i` for the iOS simulator.
For Android, run `adb reverse tcp:9099 tcp:9099` and `adb reverse tcp:8000 tcp:8000`
on the booted emulator first, then press `a`.

```sh
bun start
```

For an iOS native build, use Xcode with an iOS 16.4 or newer simulator. Run
`cd mobile && bunx expo run:ios --device` in place of `bun start`. When upgrading
from SDK 54, back up any native edits and run `bunx expo prebuild --clean` from
`mobile/` first so the generated iOS app includes the scene delegate.

Register a test account. Open Settings and scroll to the account section to confirm sync or sign out.
The Firebase terminal prints password reset links. Emulator accounts disappear
on shutdown. PostgreSQL retains its data in a Docker volume. Stop the services
with Ctrl+C in each terminal and `docker compose stop` from `backend/`.

## Project layout

- `mobile/app` owns navigation. Screens live in `mobile/components/screens`.
- `packages/shared-ui` and `packages/tailwind-preset` hold reusable controls and colours.
- `backend/app/api` owns startup, shutdown and health checks.
- `backend/app/modules/accounts` verifies tokens and resolves accounts.
- `backend/app/infrastructure/database` holds async SQLAlchemy sessions, models and Alembic migrations.

Open [API docs](http://127.0.0.1:8000/docs). `GET /health` checks the process.
`GET /ready` checks the migrated database and Redis. `PUT /api/me` requires
a Firebase bearer token and returns the current user's account, creating it on
first use. If Redis fails, account lookups continue through PostgreSQL.

After a model change, run `uv run alembic revision --autogenerate -m "describe change"`
from `backend/`. Review the migration and run `uv run alembic upgrade head`.

## Live Firebase

Enable Email/Password in Firebase Authentication and register a web app to get
the Firebase JS SDK configuration. Copy `mobile/.env.example` to `mobile/.env`,
fill in the three Firebase values and set `EXPO_PUBLIC_API_URL` to the HTTPS API
origin without a trailing slash. Restart Metro.

In `backend/.env`, set the matching `FIREBASE_PROJECT_ID`, remove
`FIREBASE_AUTH_EMULATOR_HOST` and configure the deployment's database and Redis URLs.
Remove the emulator variable from the shell too. Use Application Default Credentials
for Firebase Admin on the server. Keep private credentials out of the mobile app.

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
  export FIREBASE_PROJECT_ID=demo-storybook
  export FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099
  uv run alembic upgrade head
  uv run alembic check
  uv run python -m pytest
)
```

### iOS end-to-end test

Publish the local demo catalog using Terminal 1 above. Keep the local API and emulators running and leave mobile environment variables unset.
Use Maestro CLI and a dedicated iOS simulator. Run `bun start --localhost --port 8099`
in place of the normal start command. Open the app once and dismiss Expo Go's
developer menu. Set `SIMULATOR_UDID` to the ID from `xcrun simctl list devices booted`.

```sh
maestro --device "$SIMULATOR_UDID" test -e EMAIL=test$(date +%s)@example.test .maestro/auth.yaml
```

The flow covers validation, registration, backend sync, session restoration,
sign-out, rejected credentials and recovery. It applies the reset code through
the emulator API and signs in through the UI with the new password.
