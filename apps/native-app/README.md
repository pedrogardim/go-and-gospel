# Go&Gospel native app

Expo app for iOS, Android, and web.

## Setup

From the monorepo root:

```bash
pnpm install
cp apps/native-app/.env.example apps/native-app/.env
```

Fill in the values in `.env`. See [WEB_SETUP.md](./WEB_SETUP.md) for Google OAuth and Maps.

## Run

From the monorepo root:

```bash
pnpm app:run
```

Or from this directory:

```bash
pnpm start
pnpm web
```

End-to-end tests:

```bash
pnpm test:e2e
```

The repo-root `.env` is also loaded by Playwright.
