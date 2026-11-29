"use client"
import { getSettings, saveSettings } from "./db"
import type { LiveRates } from "./rates"

export const RATES_MAX_AGE = 60 * 60 * 1000 // hourly

let inFlight: Promise<boolean> | null = null

/** Updates the exchange rates from /api/rates when auto mode is on and the last update is over an hour old. */
export function refreshRates(force = false): Promise<boolean> {
  inFlight ??= (async () => {
    const s = await getSettings()
    if (s.ratesAuto === false && !force) return false
    if (!force && s.ratesUpdatedAt && Date.now() - s.ratesUpdatedAt < RATES_MAX_AGE) return false
    if (typeof navigator !== "undefined" && !navigator.onLine) return false
    const res = await fetch("/api/rates", { cache: "no-store" })
    const data = (await res.json().catch(() => ({}))) as Partial<LiveRates> & { error?: string }
    if (!res.ok || !data.usdBrl || !data.usdAed) throw new Error(data.error ?? `HTTP ${res.status}`)
    await saveSettings({ usdAed: data.usdAed, usdBrl: data.usdBrl, ratesUpdatedAt: Date.now(), ratesSource: data.source, ratesAsOf: data.asOf, ratesAuto: true })
    return true
  })().finally(() => (inFlight = null))
  return inFlight
}

/** Checks every 10 minutes and when the app comes back, so an hourly update never waits long. */
export function startRateUpdates(): () => void {
  const run = () => refreshRates().catch(() => {})
  const onVisible = () => document.visibilityState === "visible" && run()
  run()
  const t = setInterval(run, 10 * 60_000)
  window.addEventListener("online", run)
  document.addEventListener("visibilitychange", onVisible)
  return () => {
    clearInterval(t)
    window.removeEventListener("online", run)
    document.removeEventListener("visibilitychange", onVisible)
  }
}
