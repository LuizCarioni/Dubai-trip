"use client"
import { useEffect } from "react"
import { db, ensureSeeded } from "@/lib/db"
import { preloadPdf } from "@/lib/pdf"
import { startLiveSync, syncConfigured } from "@/lib/sync"
import { startRateUpdates } from "@/lib/rates-client"

export function AppBoot() {
  useEffect(() => {
    ensureSeeded().catch(console.error)
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(console.error)
    }
    // A saved insurance PDF must open offline even if it was never opened before.
    db.blobs.filter((b) => b.version !== undefined).count().then((n) => (n ? preloadPdf() : undefined)).catch(() => {})
    if (navigator.storage?.persist) navigator.storage.persist().catch(() => {})
    const stopRates = startRateUpdates()
    if (!syncConfigured) return stopRates
    const stopSync = startLiveSync()
    return () => {
      stopRates()
      stopSync()
    }
  }, [])
  return null
}
