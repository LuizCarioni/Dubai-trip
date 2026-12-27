# Plan

## Stack
- Next.js 15 (App Router) + TypeScript + Tailwind v4 + shadcn/ui (new-york).
- Local data: Dexie (IndexedDB). Static trip data: `src/data/*.ts`, curated from `trip.json` plus later confirmations.
- Parsing: `/api/parse` (Vercel function) calls Gemini with a JSON schema. Local fallback in `src/lib/parse.ts`.
- Sync: Supabase (`supabase/schema.sql`), one generic `records` table + `receipts` bucket, RLS by user.
- Offline: hand-written `public/sw.js` (cache-first for static assets, network-first with cache fallback for pages).
- Hosting: Vercel Hobby.

## Modules
| Path | Role | Req |
|---|---|---|
| `src/data/trip.ts` | days, plan items, bookings, wishlist, checklist, seeded prepaid expenses | R2, R5, R6, R3.7 |
| `src/data/routes.ts` | stops and legs of each day | R2.4.2 |
| `src/data/phrases.ts` | phrases | R7 |
| `src/lib/time.ts` | Dubai-time helpers | R1.4 |
| `src/lib/money.ts` | FX, totals, CSV | R3 |
| `src/lib/parse.ts` | local text parser | R4.6 |
| `src/lib/db.ts` | Dexie schema, seeding, settings | R1.3, R3 |
| `src/lib/sync.ts` + `supabase.ts` | auth + sync | R8 |
| `src/app/api/parse/route.ts` | Gemini endpoint | R4.2-R4.5, R4.8 |
| `src/app/api/keep-awake/route.ts` + `vercel.json` | daily database pings | R8.9 |
| `src/components/add-expense.tsx` | capture drawer + preview | R4 |

## Phases (each usable on its own)
1. Read-only trip: shell, Today, Bookings, Wishlist, PWA.
2. Money: manual expenses, FX totals, prepaid seed, CSV.
3. Smart capture: local parser, Gemini, preview, drafts queue.
4. Phrases + polish; Supabase sync.

## Environment variables
| Name | Where | Needed for |
|---|---|---|
| `GEMINI_API_KEY` | Vercel (server) | photo/text parsing |
| `GEMINI_MODEL` | Vercel, optional | pins a model; by default the server lists models and uses the newest `gemini-*-flash` (cached 6 h, re-listed on a 404) |
| `APP_PASSCODE` | Vercel, **required** | unlocks the whole app (src/middleware.ts + src/app/unlock/route.ts) |
| `NEXT_PUBLIC_SUPABASE_URL` | Vercel | sync |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Vercel | sync |
| `CRON_SECRET` | Vercel, optional | limits /api/keep-awake to Vercel's crons |
