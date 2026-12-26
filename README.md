# Dubai 2027 trip app

A free iPhone web app (PWA) for Luiz's Dubai trip, Jan 29 to Feb 5, 2027: day plan, bookings, wishlist,
spending in AED / USD / BRL, and Arabic phrases with audio. Works offline after the first visit.

Spec-driven: read [`specs/01-spec.md`](specs/01-spec.md) (requirements), [`specs/02-plan.md`](specs/02-plan.md) (design)
and [`specs/03-tasks.md`](specs/03-tasks.md) (status) before changing code.

## Run locally
```bash
npm install
npm test        # FX, totals, parser, trip-data checks
npm run dev     # http://localhost:3000
```

## Deploy (all free tiers)
1. **Vercel**: import this repo at vercel.com/new (framework: Next.js). Deploy.
2. **Gemini** (receipt and text reading): create a key at aistudio.google.com/apikey, then in Vercel > Settings > Environment Variables add
   `GEMINI_API_KEY` and an `APP_PASSCODE` of your choice. Redeploy. The whole app is locked behind that passcode (use a long one, e.g. 4 random words); each phone unlocks once.
3. **Supabase** (optional backup + second phone): easiest is Vercel > project > Integrations (or Storage) > Supabase, which creates
   the project and injects `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY` (or `..._PUBLISHABLE_KEY`; both are accepted).
   Manually: create a free project and add those two vars from Project Settings > API. Then edit the two emails at the top of
   `supabase/schema.sql` (you and your partner), run it in the SQL Editor and redeploy (the vars are baked in at build time).
   Both people sign in from Ajustes with their own email and see the same trip, live.
   In Supabase > Authentication > Sign In / Providers > Email, turn **off** "Confirm email" (login is email + password; no emails are sent).
   Free projects pause after ~1 week with little activity. The Vercel crons in `vercel.json` read the database four times a day to avoid that
   (check them in Vercel > Observability > Schedules > Cron Jobs). Supabase doesn't guarantee it: if it emails a pause warning, open the project in its dashboard.
   Optional: set `CRON_SECRET` (16+ random letters and numbers) in Vercel so only its crons can call `/api/keep-awake`.
4. On each iPhone: open the Vercel URL in Safari > Share > **Add to Home Screen**. Open every tab once on Wi-Fi.

Without Gemini the app still works (typed expenses use the built-in parser; photos can't be read).
Without Supabase everything is stored on the phone only.

## Where things live
- Trip content (days, bookings, wishlist, checklist, prepaid expenses): `src/data/trip.ts`
- Phrases: `src/data/phrases.ts`
- Money math: `src/lib/money.ts` · offline parser: `src/lib/parse.ts` · local DB: `src/lib/db.ts` · sync: `src/lib/sync.ts`
- Gemini endpoint: `src/app/api/parse/route.ts` (picks the newest `gemini-*-flash` model the key can use, from Google's model list; `GEMINI_MODEL` optionally pins one)
- Offline cache: `public/sw.js` (bump `VERSION` when changing it)
