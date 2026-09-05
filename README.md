# Go&Gospel Monorepo

Monorepo para Go&Gospel usando Turborepo.

## Estructura

```
.
├── apps/
│   └── native-app/          # Aplicación Expo
│   └── dashboard/           # Dashboard
└── packages/
    └── supabase/     # Migraciones de Supabase
```

## Requisitos Previos

- Node.js >= 18.0.0
- Yarn 1.22.0+

## Instalación

```bash
yarn install
```

## Desarrollo

### Ejecutar todas las apps en modo desarrollo

```bash
yarn dev
```

### Ejecutar solo la app

```bash
cd apps/native-app
yarn dev
```

O desde la raíz:

```bash
pnpm dev
```

## Scripts Disponibles

- `yarn dev` - Ejecuta todas las apps en modo desarrollo
- `yarn build` - Construye todas las apps
- `yarn lint` - Ejecuta el linter en todos los paquetes
- `yarn test` - Ejecuta los tests en todos los paquetes
- `yarn clean` - Limpia los archivos de construcción

## Configuración de Variables de Entorno

Crea un archivo `.env` en `apps/native-app/` con las siguientes variables:

```bash
# Google OAuth
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=your_web_client_id.apps.googleusercontent.com
EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID=your_ios_client_id.apps.googleusercontent.com

# Mapbox (Required for web)
EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN=pk.your_mapbox_token

# Google Maps (Required for iOS/Android)
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_api_key

# Supabase
EXPO_PUBLIC_SB_API_REST_URL=your_supabase_url
EXPO_PUBLIC_SB_API_KEY=your_supabase_key
EXPO_PUBLIC_S3_BUCKET=uploads
```

Ver [apps/native-app/WEB_SETUP.md](apps/native-app/WEB_SETUP.md) para instrucciones detalladas.

## Tecnologías

- [Turborepo](https://turbo.build/repo) - Sistema de build para monorepos
- [Expo](https://expo.dev) - Framework para React Native
- [Supabase](https://supabase.com) - Backend as a Service
