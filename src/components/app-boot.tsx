"use client"
import { useEffect } from "react"
import { ensureSeeded } from "@/lib/db"
import { startLiveSync, syncConfigured } from "@/lib/sync"

export function AppBoot() {
  useEffect(() => {
    ensureSeeded().catch(console.error)
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(console.error)
    }
    if (navigator.storage?.persist) navigator.storage.persist().catch(() => {})
    if (!syncConfigured) return
    return startLiveSync()
  }, [])
  return null
}
