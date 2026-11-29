"use client"
import { useEffect } from "react"
import { ensureSeeded } from "@/lib/db"
import { startLiveSync, syncConfigured } from "@/lib/sync"
import { startRateUpdates } from "@/lib/rates-client"

export function AppBoot() {
  useEffect(() => {
    ensureSeeded().catch(console.error)
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(console.error)
    }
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
