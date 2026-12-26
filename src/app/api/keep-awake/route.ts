import { createClient } from "@supabase/supabase-js"
import { NextResponse } from "next/server"
import { cronAllowed, pingDatabase } from "@/lib/keep-awake"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

// Called by the Vercel crons in vercel.json. Outside the app lock (crons have no cookie), so it takes no input,
// returns no trip data, and makes at most one round of queries per minute per server instance.
const MIN_GAP_MS = 60_000
let lastRun = 0

export async function GET(req: Request) {
  if (!cronAllowed(req.headers.get("authorization"), process.env.CRON_SECRET)) {
    return NextResponse.json({ ok: false }, { status: 401 })
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  if (!url || !key) return NextResponse.json({ ok: true, skipped: "sync not configured" })
  if (Date.now() - lastRun < MIN_GAP_MS) return NextResponse.json({ ok: true, skipped: "just ran" })
  lastRun = Date.now()

  try {
    // Signed-out request: row security returns no rows, but the query still runs in the database.
    const sb = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
    const queries = await pingDatabase(() => sb.from("trip_records").select("id").limit(1).abortSignal(AbortSignal.timeout(8000)))
    console.log(`[keep-awake] ok, ${queries} queries`)
    return NextResponse.json({ ok: true })
  } catch (e) {
    lastRun = 0
    console.error("[keep-awake] failed:", (e as Error).message)
    return NextResponse.json({ ok: false }, { status: 502 })
  }
}
