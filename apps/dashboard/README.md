# Go&Gospel Dashboard

Dashboard administrativo para Go&Gospel construido con Refine y Supabase.

## Características

- Gestión completa de usuarios, voluntarios y organizaciones
- Gestión de oportunidades y aplicaciones
- Dashboard de analytics con métricas y gráficos
- Autenticación con Supabase
- CRUD completo para todas las entidades

## Configuración

1. Copia el archivo `.env.example` a `.env`:

```bash
cp .env.example .env
```

2. Configura las variables de entorno:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

3. Instala las dependencias:

```bash
yarn install
```

4. Ejecuta el servidor de desarrollo:

```bash
yarn dev
```

O desde la raíz del monorepo:

```bash
yarn dashboard:run
```

## Estructura

- `src/pages/` - Páginas CRUD para cada recurso
- `src/components/` - Componentes reutilizables
- `src/providers/` - Providers de Refine (Supabase)
- `src/utils/` - Utilidades (cliente de Supabase)

## Recursos Disponibles

- Dashboard
- Usuarios
- Voluntarios
- Organizaciones
- Oportunidades
- Aplicaciones
- Mensajes
- Documentos
- Habilidades
- Áreas
- Códigos de Verificación
