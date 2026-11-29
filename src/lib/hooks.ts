"use client"
import { useLiveQuery } from "dexie-react-hooks"
import { useEffect, useState } from "react"
import { db, DEFAULT_SETTINGS } from "./db"
import type { Settings } from "./types"

export function useSettings(): Settings {
  const s = useLiveQuery(() => db.settings.get("settings"), [])
  return { ...DEFAULT_SETTINGS, ...(s ?? {}) }
}

export function useExpenses() {
  return useLiveQuery(() => db.expenses.orderBy("at").reverse().filter((e) => !e.deleted).toArray(), []) ?? []
}

export function useStateMap(prefix: string) {
  const rows = useLiveQuery(() => db.state.where("id").startsWith(prefix).toArray(), [prefix]) ?? []
  return Object.fromEntries(rows.map((r) => [r.id.slice(prefix.length), r.value])) as Record<string, string>
}

export function useOnline() {
  const [online, setOnline] = useState(true)
  useEffect(() => {
    setOnline(navigator.onLine)
    const on = () => setOnline(true)
    const off = () => setOnline(false)
    window.addEventListener("online", on)
    window.addEventListener("offline", off)
    return () => {
      window.removeEventListener("online", on)
      window.removeEventListener("offline", off)
    }
  }, [])
  return online
}

/**
 * Current time, re-rendered every minute. Null on the server and the first client render,
 * so the prerendered HTML never disagrees with the phone's clock (no hydration mismatch).
 */
export function useNow(intervalMs = 60_000): Date | null {
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    setNow(new Date())
    const t = setInterval(() => setNow(new Date()), intervalMs)
    return () => clearInterval(t)
  }, [intervalMs])
  return now
}
