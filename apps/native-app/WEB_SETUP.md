# Web setup

The Expo app runs in the browser as well as on iOS and Android. Web builds use Google Maps and the browser Google OAuth flow.

## Required environment variables

Create `apps/native-app/.env` from `.env.example`.

### Google Sign-In

```bash
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=your_web_client_id.apps.googleusercontent.com
```

Create a Web OAuth client in Google Cloud Console and add your local origin, for example `http://localhost:8081` or `http://localhost:19006`.

### Google Maps

```bash
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
```

Enable Maps JavaScript API, Geocoding API, and Places API on that key. Restrict the key by HTTP referrer for web and by app bundle ID / package name for native builds.

### Supabase

```bash
EXPO_PUBLIC_SB_API_REST_URL=https://your-project.supabase.co
EXPO_PUBLIC_SB_API_KEY=your_supabase_anon_key
EXPO_PUBLIC_S3_BUCKET=uploads
```

## Platform-specific files

Expo loads `.web.tsx` files in the browser:

- `sections/auth/components/GoogleLoginButton.web.tsx` uses `@react-oauth/google`
- `sections/maps/components/MapPicker/MapPicker.web.tsx` uses Google Maps
- `sections/maps/components/WebMarkerMap/WebMarkerMap.tsx` uses Google Maps

On iOS and Android the same screens use `@react-native-google-signin/google-signin` and `react-native-maps`.

## Metro

`metro.config.js` resolves `.web.*` files and keeps the native app's `node_modules` first so the pnpm monorepo layout works with Metro.

If module resolution fails:

```bash
pnpm start --clear
```

## Run on web

```bash
pnpm web
```

Firebase Hosting is configured at the repo root to serve `apps/native-app/dist` after `pnpm build` in the native app (`expo export --platform web`).

## Notes

- File uploads use Supabase Storage on every platform.
- `expo-location` uses the browser geolocation API on web.
- Restrict every public client key in the provider console. Do not commit `.env`.
