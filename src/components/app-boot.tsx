"use client"
import { useEffect } from "react"
import { ensureSeeded } from "@/lib/db"
import { syncNow, syncConfigured } from "@/lib/sync"

export function AppBoot() {
  useEffect(() => {
    ensureSeeded().catch(console.error)
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(console.error)
    }
    if (navigator.storage?.persist) navigator.storage.persist().catch(() => {})
    if (!syncConfigured) return
    const run = () => syncNow().catch(() => {})
    run()
    window.addEventListener("online", run)
    const t = setInterval(run, 5 * 60_000)
    return () => {
      window.removeEventListener("online", run)
      clearInterval(t)
    }
  }, [])
  return null
}
