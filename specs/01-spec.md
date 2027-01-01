# Spec: Dubai trip app (v1)

Source of truth for decisions: the "Dubai Trip App: Spec & Information Architecture" doc (Nov 23, 2026).
This file turns it into testable requirements. Code follows this file; if they disagree, fix one of them on purpose.

## Context
- Trip: Luiz + girlfriend, Dubai, Jan 29 to Feb 5, 2027 (leave FLN Jan 28). Both on iPhone.
- Must be free: Vercel Hobby, Supabase free, Gemini API free tier.
- One shared money pot. Luiz pays almost everything. No split logic.
- Currencies: AED, USD, BRL. No budget ceiling (v1 shows spending only).

## Users
- U1 Luiz: the only writer in v1.
- U2 Girlfriend: read-only via the same install for now. Own logging is a later nice-to-have.

## Requirements

### R1 App shell
- R1.1 Installable to the iPhone home screen (manifest, icons, standalone display).
- R1.2 Five bottom tabs: Today, Money, Wishlist, Bookings, Phrases. Settings behind a header icon.
- R1.3 After one online visit, every tab opens with no network (service worker cache + IndexedDB).
- R1.4 All times are shown in Dubai time (Asia/Dubai, UTC+4) regardless of phone time zone.
- R1.5 The interface is in Brazilian Portuguese (pt-BR dates and numbers). Stored values (categories, methods) stay as English keys. Arabic phrases show Arabic, transliteration and the Portuguese meaning.

### R2 Today
- R2.1 Before Jan 29 (Dubai time): countdown to departure and the pre-trip checklist (tick items, stored locally).
- R2.2 During the trip: the current day's timeline; a "Next up" card for the next item not done whose time has not passed.
- R2.3 Pick any trip day with a day strip.
- R2.4 Each item: time, title, place, booking ref (tap to copy), notes; actions: Google Maps, Uber, Careem; mark done.
- R2.4.1 Meal items list the chosen restaurants, then the backups ("Outras opções"), each with cuisine, price for two, an Instagram link (photos and menu) and a map link.
- R2.4.2 Each day has a "Dia inteiro no Google Maps" button (driving route through the day's stops) and a collapsed list of the legs between stops: transport, time, cost for two, notes and a Google Maps directions link. Legs that depend on a choice (the Jan 29 dinner) say which one. Works offline except for opening Google Maps.
- R2.5 Today's spend total in the display currency.

### R3 Money
- R3.1 Trip total in AED / USD / BRL (toggle), split "before trip" vs "during trip".
- R3.2 Breakdown by category and by day.
- R3.3 Expense list newest first; filter by day, category, payment method.
- R3.4 Add, edit, delete an expense. View its receipt photo.
- R3.5 Conversion uses Settings FX rates (defaults 1 USD = 3.6725 AED, 1 USD = 5.90 BRL).
- R3.6 If an expense has a charged amount (e.g. USD from the Arq screenshot), totals use it instead of the converted price.
- R3.7 Prepaid bookings are seeded once as "before trip" expenses and can be edited or deleted. When a booking is cancelled or its seed is corrected (the corrected one gets a new id), the old seed is retired: phones turn the seeded row into a tombstone if it still holds the original charge, so sync removes it from the shared trip.
- R3.8 CSV export of all expenses.
- R3.9 Exchange rates update automatically every hour when online (/api/rates: AwesomeAPI USD-BRL intraday, ExchangeRate-API and Frankfurter as fallbacks; AED stays at the 3.6725 peg). "Salvar manual" switches to manual rates; "Voltar ao automático" switches back. Each expense freezes the rates at save time, so past totals do not move.

### R4 Expense capture
- R4.1 One "+" button opens a drawer with a text box and a photo button.
- R4.2 Typed text: parsed by Gemini when online; by the local parser when offline or if Gemini fails.
- R4.2.1 Photos (HEIC, large JPEG, PNG screenshots) are converted on the phone to a JPEG under 2.5 MB before upload (Vercel body limit 4.5 MB). Unreadable images and server errors (413, 504, non-JSON) show a short pt-BR message.
- R4.3 Photo (receipt or Arq screenshot): parsed by Gemini. Offline: saved as a draft to parse later.
- R4.4 Every parse ends in an editable preview. Nothing saves without confirmation.
- R4.5 Arq screenshot for a purchase already logged: preview offers to attach the charged amount to that expense.
- R4.6 Local parser understands amount + currency + keywords ("45 aed taxi to marina" = 45 AED, Transportation) and falls back to the last used category.
- R4.7 Manual form always available.
- R4.8 The Gemini key stays on the server. The parse endpoint requires the app passcode when one is configured.

Categories: Food, Groceries, Transportation, Activities, Gifts/Shopping, Lodging, Other.
Payment methods: Arq card (USD), AED cash, Brazilian credit card.

### R5 Wishlist
- R5.1 Segments: Attractions and Restaurants.
- R5.2 Card: name, area, price level or estimate, best-fit day, status, notes.
- R5.3 Set status (want, booked, done, skipped); filter by status; open in Maps.
- R5.4 Restaurants link to their official Instagram page. When no trustworthy page exists there is no link, and the note says so; fan-run pages are labelled.

### R6 Bookings
- R6.1 Groups: Flights, Stays, Activities, Dinners.
- R6.2 Each: ref (copy), date and time, cost, paid status, cancel deadline, contact, address (Maps).
- R6.3 Cancel deadlines still ahead are highlighted.
- R6.4 Travel insurance, above the other groups: one card per traveller, listing each policy they hold (SulAmérica, Mastercard). Opening a policy shows a tap-to-call line, its documents, conditions or gaps worth knowing, and coverage limits as printed.
- R6.4.1 A policy can have several PDFs. They are added from a phone, one by one or all at once (the app reads each first page to find its owner and place). Each can be viewed in the app (pdf.js, tap to zoom), downloaded (share sheet on iPhone) and removed. The PDFs and the certificate numbers read from them sync to both phones and open offline.
- R6.4.2 The repo is public: PDFs, certificate numbers, CPF, birth dates and card digits are never committed. They live only in the members-only table and bucket.

### R7 Phrases
- R7.1 Categories: Basics, Restaurant, Taxi, Shopping, Emergency (~40 phrases).
- R7.2 Each phrase: English, Arabic script, transliteration.
- R7.3 Tap to play with the iPhone Arabic voice (Web Speech API); large "show" mode; star favourites.

### R8 Sync (optional, turns on when Supabase is configured)
- R8.1 Data lives on the phone first. Sync is a bonus, not a requirement to use the app.
- R8.2 Email + password login, no emails sent ('Confirm email' is off in Supabase: the free plan can't edit templates without custom SMTP, and magic links don't work in the home-screen app). Each person creates an account once; data access still requires being in `trip_members`.
- R8.3 One shared trip: every email in `trip_members` reads and writes the same records (expenses, checklist, wishlist, done flags). Other emails see nothing (RLS).
- R8.4 Receipt photos upload to Supabase Storage (shared `trip/` folder, members only).
- R8.6 Near real time: sync ~1.5 s after each local edit, on a live change from the other phone (Supabase Realtime), when the app comes back to the foreground or online, and every 5 min.
- R8.7 Conflicts: last write wins per record, by the editing phone's clock, enforced on the server too, so a stale offline edit never overwrites a newer one. New expenses never conflict (unique ids). Deletes are tombstones. Seeded prepaid items carry the oldest timestamp so a real edit always wins.
- R8.8 Not shared: Ajustes (exchange rates, defaults) and drafts stay per phone.
- R8.5 Unsynced expenses show a "not synced" badge.

- R8.9 Keep awake: Supabase pauses free projects with too little database activity over 7 days. Four daily Vercel crons (Hobby allows each cron once a day) call /api/keep-awake, which reads the database 3 times. Failures return 502 and log `[keep-awake]`.

### R9 Access gate
- R9.1 Nothing is served without unlocking: pages, JS chunks (they contain the itinerary and booking refs), RSC payloads and /api all require the `dt_auth` cookie. Only the lock screen, manifest, icons, robots.txt, sw.js and /api/keep-awake are public. The last one takes no input, returns no trip data, and requires CRON_SECRET when that is set.
- R9.2 Unlock = APP_PASSCODE typed on a server-rendered /unlock page; the server sets an httpOnly, Secure, SameSite=Lax cookie holding HMAC(APP_PASSCODE), valid 180 days. Changing APP_PASSCODE logs out every device.
- R9.3 Wrong attempts: 1 s delay and 5 failures per IP per 15 min (best effort, per server instance).
- R9.4 Fails closed in production if APP_PASSCODE is missing.
- R9.5 Offline use keeps working after the first unlock (service worker cache). "Bloquear este aparelho" in Ajustes clears the cookie and the offline cache.
- R9.6 noindex everywhere (X-Robots-Tag, meta robots, robots.txt).

## Non-goals (v1)
Splitting costs, booking inside the app, AI chat, social features, budget vs actual.

## Acceptance checks
- A1 `npm test` passes (FX, totals, local parser, trip data integrity).
- A2 `npm run build` passes.
- A3 Airplane mode after first load: all five tabs render; a typed expense saves with the local parser.
- A4 "45 aed taxi to marina" previews as 45 AED, Transportation, Arq card default.
- A5 An expense of 100 AED with charged 27.50 USD counts as 27.50 USD in the USD total.
