# Go&Gospel

A cross-platform app that connects volunteers with churches and ministries through mapped service opportunities, applications, chat, and reviews.

**Status:** Built and shipped solo by Pedro Gardim (2024–2026). Previously published on the App Store / Google Play; no longer live.

## 30-second summary

Go&Gospel is a TypeScript monorepo with an Expo client for iOS, Android, and web, a Refine admin dashboard, and a Supabase backend. Volunteers browse nearby opportunities and events, apply, chat with organizations, and leave reviews. Organizations publish opportunities, manage applicants, and keep a public ministry profile. Super-admins moderate the catalog from the dashboard. Auth, Postgres with PostGIS, row-level security, storage, and a push-dispatch edge function all live in Supabase. The web build is set up for Firebase Hosting.

## Stack

| Layer | Choice |
| --- | --- |
| Monorepo | pnpm workspaces, Turborepo |
| Mobile + web client | Expo 51, React Native 0.74, Expo Router, NativeWind, Zustand, React Query |
| Admin dashboard | Vite, React, Refine, Ant Design, Recharts |
| Backend | Supabase (Auth, Postgres 17, PostGIS, Storage, RLS, Edge Functions) |
| Maps | Google Maps / Places on native and web; `react-native-maps` on iOS/Android |
| Auth | Email/password, email OTP, Google Sign-In |
| i18n | i18next with English, Spanish, and Portuguese |
| Web hosting | Firebase Hosting (`apps/native-app/dist`) |
| Tests | Jest, Playwright end-to-end specs for the web client |

## Features

These are implemented in the current tree:

- Onboarding for visitors, volunteers, and organizations
- Email/password login, email OTP, password reset, and Google Sign-In
- Opportunity and event posts with location, dates, skills, images, and an end-date expiry
- Explore feed with search, filters, sorting, favorites, and a map
- Ministries directory with list, search, and map
- Applications workflow: apply, approve, decline, cancel
- In-app chat on an application thread (Supabase Realtime)
- In-app notifications plus a `dispatch-push` edge function for Expo push
- Reviews after an application
- Role-aware navigation for visitors, volunteers, and organizations
- Visitor browsing of the events wall and ministries directory on web
- Admin dashboard CRUD for accounts, volunteers, organizations, opportunities, applications, messages, documents, skills, areas, and verification codes
- Dashboard analytics cards and charts over those same resources
- Local seed data for development (`packages/supabase/seed.sql`)

## Architecture

```mermaid
flowchart LR
  subgraph clients [Clients]
    Native["Expo app<br/>iOS / Android / Web"]
    Dash["Refine dashboard<br/>Vite"]
  end

  subgraph supabase [Supabase]
    Auth["Auth<br/>email, OTP, Google"]
    DB["Postgres + PostGIS<br/>RLS policies"]
    Storage["Storage<br/>uploads bucket"]
    Fn["Edge function<br/>dispatch-push"]
  end

  Google["Google OAuth"]
  Maps["Google Maps / Places"]
  Push["Expo Push API"]
  Hosting["Firebase Hosting"]

  Native --> Auth
  Native --> DB
  Native --> Storage
  Native --> Fn
  Native --> Google
  Native --> Maps
  Dash --> Auth
  Dash --> DB
  Fn --> Push
  Native -. web export .-> Hosting
```

The Expo app talks to Supabase with the anonymous key and relies on RLS. The dashboard does the same. Privileged jobs, such as granting super-admin, use `SUPABASE_SERVICE_ROLE_KEY` from the environment and stay off the client.

## Notable engineering decisions

- **One Expo codebase for three targets.** Native maps use `react-native-maps`; web map screens use Google Maps through `.web.tsx` files so Metro does not load native map modules in the browser.
- **PostGIS for discovery.** Opportunities and organization profiles store `geography(Point, 4326)` with GiST indexes. Explore queries can sort and filter by distance.
- **RLS as the authorization boundary.** Migrations enable RLS on application tables and add super-admin policies. The client never needs a service-role key.
- **pnpm + Metro.** `.npmrc` keeps the native app on a layout Metro can resolve inside the monorepo, while the dashboard stays on the normal pnpm linker.
- **Role-specific navigation.** Tab bars and web headers change with visitor, volunteer, and organization state. Visitors can open the public events and ministries surfaces without signing in.
- **Replace AWS uploads with Supabase Storage.** Image upload uses the same storage API on iOS, Android, and web.

## Repository layout

```
.
├── apps/
│   ├── native-app/          # Expo app for iOS, Android, and web
│   └── dashboard/           # Refine admin dashboard
├── packages/
│   └── supabase/            # Migrations, seed, RLS, edge function
├── firebase.json            # Hosting config for the web export
└── turbo.json
```

Brand assets live in `apps/native-app/sections/common/assets/` (`logo.svg`, `images/icon.png`, `images/splash.png`, and onboarding illustrations). The repo does not include store screenshots.

## Run locally

Requirements:

- Node.js >= 18
- pnpm 9 (`packageManager` in the root `package.json`)
- A Supabase project, or the Supabase CLI for local migrations
- Google OAuth client IDs and a Google Maps API key for full app flows

```bash
pnpm install
```

Copy the example env files and fill in your own values:

```bash
cp .env.example .env
cp apps/native-app/.env.example apps/native-app/.env
cp apps/dashboard/.env.example apps/dashboard/.env
```

Apply schema and seed data if you are using a linked or local Supabase project:

```bash
pnpm db:migrate
# optional local reset, includes seed.sql
pnpm db:reset
```

Start everything:

```bash
pnpm dev
```

Useful scripts from the repo root:

| Command | What it does |
| --- | --- |
| `pnpm dev` | Runs workspace `dev` tasks through Turborepo |
| `pnpm app:run` | Starts the Expo app |
| `pnpm dashboard:run` | Starts the dashboard |
| `pnpm android` / `pnpm ios` | Native runs |
| `pnpm app:e2e` | Playwright specs for the web client |
| `pnpm db:grant-super-admin` | Grants super-admin with the service-role key |

Web setup notes are in [apps/native-app/WEB_SETUP.md](apps/native-app/WEB_SETUP.md). Dashboard setup is in [apps/dashboard/README.md](apps/dashboard/README.md).

Seed accounts use `@example.com` addresses and a documented development password. They are fixtures for local work.

## Environment variables

| Variable | Where | Purpose |
| --- | --- | --- |
| `EXPO_PUBLIC_SB_API_REST_URL` | native app | Supabase URL |
| `EXPO_PUBLIC_SB_API_KEY` | native app | Supabase anon key |
| `EXPO_PUBLIC_S3_BUCKET` | native app | Storage bucket name, default `uploads` |
| `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` | native app | Google OAuth web client |
| `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` | native app | Google OAuth iOS client |
| `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY` | native app | Maps, geocoding, Places |
| `EXPO_PUBLIC_SUPPORT_WHATSAPP_PHONE` | native app | Optional support deep link |
| `VITE_SUPABASE_URL` | dashboard | Supabase URL |
| `VITE_SUPABASE_ANON_KEY` | dashboard | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | local scripts / edge function | Server-only admin key |

Public client keys belong in env files and in the provider consoles with URL, bundle ID, and API restrictions. Service-role keys stay on the server.
