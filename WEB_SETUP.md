# Configuración para Soporte Web

Este documento describe la configuración necesaria para ejecutar la aplicación en la web.

## Variables de Entorno Requeridas

Para que la aplicación funcione correctamente en la web, necesitas configurar las siguientes variables de entorno en tu archivo `.env`:

### 1. Google Sign-In

```bash
# Client ID de Google OAuth para Web
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=tu_client_id_web.apps.googleusercontent.com
```

**¿Cómo obtenerlo?**

1. Ve a [Google Cloud Console](https://console.cloud.google.com/)
2. Selecciona tu proyecto o crea uno nuevo
3. Ve a "APIs & Services" > "Credentials"
4. Crea o usa un "OAuth 2.0 Client ID" existente de tipo "Web application"
5. Copia el Client ID

### 2. Mapbox (Para Mapas en Web)

```bash
# Access Token de Mapbox para react-map-gl
EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN=pk.tu_token_de_mapbox
```

**¿Cómo obtenerlo?**

1. Ve a [Mapbox](https://www.mapbox.com/)
2. Crea una cuenta o inicia sesión
3. Ve a tu [página de tokens](https://account.mapbox.com/access-tokens/)
4. Copia tu "Default public token" o crea uno nuevo
5. El token debe comenzar con `pk.`

### 3. Google Maps API (Ya existente)

```bash
# API Key de Google Maps (ya configurado)
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=tu_api_key
```

## Archivo .env de Ejemplo

Crea o actualiza tu archivo `.env` en la raíz del proyecto:

```bash
# Google OAuth
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=123456789-abc123.apps.googleusercontent.com
EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID=123456789-ios123.apps.googleusercontent.com

# Mapbox
EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN=pk.eyJ1IjoiZXhhbXBsZSIsImEiOiJjbGV4YW1wbGUifQ.example_token

# Google Maps
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=AIzaSyExample123456789
```

## Componentes Web Creados

Los siguientes componentes tienen versiones específicas para web (archivos `.web.tsx`):

### 1. GoogleLoginButton

- **Archivo**: `sections/auth/components/GoogleLoginButton.web.tsx`
- **Dependencia**: `@react-oauth/google`
- **Función**: Maneja la autenticación con Google en navegadores web

### 2. MissionMap

- **Archivo**: `sections/mission/components/MissionMap/MissionMap.web.tsx`
- **Dependencia**: `react-map-gl` y `mapbox-gl`
- **Función**: Muestra el mapa con marcadores de misiones usando Mapbox

### 3. MapPicker

- **Archivo**: `sections/maps/components/MapPicker/MapPicker.web.tsx`
- **Dependencia**: `react-map-gl` y `mapbox-gl`
- **Función**: Permite seleccionar ubicaciones en el mapa

## Cómo Funciona

Expo automáticamente carga los archivos `.web.tsx` cuando se ejecuta la aplicación en el navegador:

- En **iOS/Android**: Se usa `ComponentName.tsx` (react-native-maps, @react-native-google-signin)
- En **Web**: Se usa `ComponentName.web.tsx` (react-map-gl, @react-oauth/google)

## Configuración de Metro Bundler

El proyecto incluye un archivo `metro.config.js` que configura Metro para:

1. Reconocer archivos `.web.tsx` automáticamente
2. Evitar cargar `react-map-gl` y `mapbox-gl` en iOS/Android (solo se usan en web)
3. Permitir la resolución correcta de módulos en todas las plataformas

**Importante**: Si encuentras errores de resolución de módulos, limpia la caché:

```bash
npx expo start --clear
```

## Ejecutar en Web

```bash
# Iniciar el servidor de desarrollo web
yarn web

# O con expo directamente
npx expo start --web

# Si hay problemas, limpia la caché primero
npx expo start --web --clear
```

## Dependencias Instaladas

Las siguientes dependencias fueron agregadas para soporte web:

```json
{
  "@react-oauth/google": "^0.12.2",
  "react-map-gl": "^8.1.0",
  "mapbox-gl": "^3.15.0"
}
```

**Nota importante sobre react-map-gl v8.x**: Esta versión usa módulos ESM y requiere importar desde subpaths específicos:

- `import Map from "react-map-gl/mapbox"` para usar con Mapbox GL
- `import Map from "react-map-gl/maplibre"` para usar con MapLibre GL

Los componentes web ya están configurados para usar `react-map-gl/mapbox`.

## Notas Importantes

1. **Mapbox vs Google Maps**: En web usamos Mapbox en lugar de Google Maps porque `react-native-maps` no funciona en navegadores.

2. **Google Sign-In**: La implementación web usa el flujo OAuth estándar de Google, diferente al SDK nativo.

3. **Almacenamiento de Archivos**: Se usa **Supabase Storage** en lugar del AWS SDK para subir archivos. Supabase Storage:

   - Funciona perfectamente en web, iOS y Android
   - No requiere configuración adicional
   - Es más simple y ligero que el AWS SDK
   - Usa la misma API en todas las plataformas

4. **Estilo del Mapa**: Puedes cambiar el estilo del mapa editando `mapStyle` en los componentes web:

   - `mapbox://styles/mapbox/streets-v12` (actual)
   - `mapbox://styles/mapbox/dark-v11`
   - `mapbox://styles/mapbox/light-v11`
   - O crea un estilo personalizado en Mapbox Studio

5. **Configuración de Origen**: Asegúrate de agregar tu dominio web a las URLs autorizadas en Google Cloud Console y las URLs autorizadas en Mapbox.

## Mejoras Implementadas

- ✅ **Supabase Storage**: Reemplazamos el AWS SDK con Supabase Storage para mejor compatibilidad multiplataforma
- ✅ **Mapas Web**: Implementación con Mapbox que mantiene todas las funcionalidades
- ✅ **Google OAuth**: Autenticación web completamente funcional
- ✅ **Clusters**: La funcionalidad de clustering funciona igual en web y móvil usando `supercluster`
- ✅ **Geolocalización**: `expo-location` funciona en web usando la API de geolocalización del navegador

## Limitaciones Conocidas

- **react-native-keyboard-controller**: No tiene implementación web, pero el manejo del teclado nativo de React Native funciona en web sin problemas

## Troubleshooting

### Error: "While trying to resolve module `react-map-gl`..."

Este error ocurre cuando Metro intenta cargar `react-map-gl` en iOS/Android.

**Solución**:

1. Verifica que existe el archivo `metro.config.js` en la raíz del proyecto
2. Limpia la caché: `npx expo start --clear`
3. Reinicia el servidor de desarrollo

El archivo `metro.config.js` ya está configurado para evitar que estos paquetes web se carguen en plataformas nativas.

### Error: "EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN is not defined"

- Asegúrate de que el archivo `.env` está en la raíz del proyecto
- Reinicia el servidor de desarrollo después de agregar variables
- Verifica que la variable empiece con `EXPO_PUBLIC_`

### Error en Google Sign-In

- Verifica que el Client ID sea correcto
- Asegúrate de que tu dominio esté en las URLs autorizadas
- En desarrollo local, agrega `http://localhost:19006` a las URLs autorizadas en Google Cloud Console

### Mapa no se muestra en web

- Verifica que el token de Mapbox sea válido (debe empezar con `pk.`)
- Revisa la consola del navegador para errores de red
- Asegúrate de que los estilos CSS de Mapbox se estén cargando (`import "mapbox-gl/dist/mapbox-gl.css"`)
- Verifica que no haya bloqueadores de contenido que interfieran

### La app se crashea en iOS/Android después de agregar los paquetes web

- Limpia la caché de Metro: `npx expo start --clear`
- Verifica que el archivo `metro.config.js` está presente y correctamente configurado
- Los paquetes `react-map-gl` y `mapbox-gl` solo deben cargarse en web, no en nativo
