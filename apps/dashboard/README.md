# Go&Gospel dashboard

Admin dashboard built with Refine and Supabase.

## Features

- User, volunteer, and organization management
- Opportunity and application management
- Messages, documents, skills, areas, and verification codes
- Analytics cards and charts
- Supabase email/password authentication

## Setup

1. Copy the example env file:

```bash
cp .env.example .env
```

2. Set:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

3. Install from the monorepo root:

```bash
pnpm install
```

4. Start the dashboard:

```bash
pnpm dashboard:run
```

Or from this directory:

```bash
pnpm dev
```

## Structure

- `src/pages/` — CRUD pages for each resource
- `src/components/` — shared layout
- `src/providers/` — Refine Supabase providers
- `src/utils/` — Supabase client

## Resources

- Dashboard
- Users
- Volunteers
- Organizations
- Opportunities
- Applications
- Messages
- Documents
- Skills
- Areas
- Verification codes
