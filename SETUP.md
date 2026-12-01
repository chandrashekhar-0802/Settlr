# Local setup

Requirements: Node.js 20.9+ (tested on 24), npm.

```powershell
npm install
npm run dev          # http://localhost:3000 — demo mode, no keys needed
```

## Checks

```powershell
npm run check        # eslint + tsc --noEmit + vitest
npx playwright install chromium
npm run build
npm run test:e2e     # starts `next start` on :3100 and runs journeys + screenshots
```

## Connected mode (optional, Supabase free tier)

1. Create a project at supabase.com (free plan).
2. In the SQL editor, run `supabase/migrations/0001_init.sql` and `0002_grants.sql`, then optionally `supabase/seed.sql` (demo rows, labelled DEMO).
3. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (Project Settings → API). Do not paste keys into chat, issues or commits.
4. Or run both migrations and the seed in one go: add `SUPABASE_DB_URL` (Connect → Session pooler URI) to `.env.local` and run `npm run db:setup`, then delete that line.
5. Review inquiries, provider applications and reports in Supabase → Table Editor. There are no website accounts.

No service-role key is used by the app.
