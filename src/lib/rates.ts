import type { Rates } from "./money"

// AED is pegged to the dollar; only accept a provider value close to the peg.
export const AED_PEG = 3.6725

export interface LiveRates extends Rates {
  source: string
  asOf: string // ISO
}

type Fetch = (url: string, init?: RequestInit) => Promise<Response>

const plausibleBrl = (n: unknown): n is number => typeof n === "number" && n > 2 && n < 15
const aedFrom = (n: unknown) => (typeof n === "number" && Math.abs(n - AED_PEG) < 0.05 ? n : AED_PEG)

/** Free, no-key sources in order. AwesomeAPI updates USD-BRL during the day; the others are daily fallbacks. */
export async function fetchLiveRates(f: Fetch = fetch): Promise<LiveRates> {
  const errors: string[] = []
  const get = async (url: string) => {
    const res = await f(url, { headers: { accept: "application/json" }, signal: AbortSignal.timeout(6000) })
    if (!res.ok) throw new Error(`${url} HTTP ${res.status}`)
    return res.json()
  }

  try {
    const j = await get("https://economia.awesomeapi.com.br/json/last/USD-BRL")
    const brl = Number(j?.USDBRL?.bid)
    if (plausibleBrl(brl)) {
      const ts = Number(j.USDBRL.timestamp)
      return { usdAed: AED_PEG, usdBrl: brl, source: "AwesomeAPI", asOf: new Date(ts > 0 ? ts * 1000 : Date.now()).toISOString() }
    }
    errors.push("awesomeapi: bad value")
  } catch (e) {
    errors.push(`awesomeapi: ${(e as Error).message}`)
  }

  try {
    const j = await get("https://open.er-api.com/v6/latest/USD")
    if (j?.result === "success" && plausibleBrl(j.rates?.BRL)) {
      return { usdAed: aedFrom(j.rates.AED), usdBrl: j.rates.BRL, source: "ExchangeRate-API", asOf: new Date((j.time_last_update_unix ?? Date.now() / 1000) * 1000).toISOString() }
    }
    errors.push("er-api: bad value")
  } catch (e) {
    errors.push(`er-api: ${(e as Error).message}`)
  }

  try {
    const j = await get("https://api.frankfurter.app/latest?from=USD&to=BRL")
    if (plausibleBrl(j?.rates?.BRL)) return { usdAed: AED_PEG, usdBrl: j.rates.BRL, source: "Frankfurter (BCE)", asOf: new Date(`${j.date}T16:00:00Z`).toISOString() }
    errors.push("frankfurter: bad value")
  } catch (e) {
    errors.push(`frankfurter: ${(e as Error).message}`)
  }

  throw new Error(errors.join("; "))
}
