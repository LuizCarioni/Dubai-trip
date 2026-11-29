import { NextResponse } from "next/server"
import { fetchLiveRates } from "@/lib/rates"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

// Behind the app lock (middleware). Phones call this at most hourly.
export async function GET() {
  try {
    const r = await fetchLiveRates()
    return NextResponse.json(r, { headers: { "cache-control": "private, max-age=600" } })
  } catch (e) {
    return NextResponse.json({ error: `Sem cotação agora: ${(e as Error).message}` }, { status: 502 })
  }
}
