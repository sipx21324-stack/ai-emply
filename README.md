# ai-emply

Bilingual AI workforce platform prototype (Next.js).

## Local

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Demo mode works in the browser without a database (localStorage). Auth / shared workspace APIs need PostgreSQL.

## Env (optional for UI prototype)

```bash
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DB
```

## Vercel

1. Import this GitHub repo in Vercel.
2. Framework preset: **Next.js** (auto-detected).
3. For a UI-only prototype, deploy without `DATABASE_URL` — landing + demo workspace still run.
4. For login/register/shared workspace, add a Postgres DB (e.g. Neon / Vercel Postgres) and set `DATABASE_URL`, then run migrations from `src/db/schema.ts`.

```bash
npm run build
npm start
```
