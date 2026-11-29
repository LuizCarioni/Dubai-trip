"use client"
import { db } from "./db"
import { supabase } from "./supabase"
import type { Expense } from "./types"

export const syncConfigured = !!supabase

type Row = { id: string; kind: "expense" | "state"; data: Record<string, unknown>; updated_at: number; server_updated_at: string }

let running: Promise<SyncResult> | null = null

export interface SyncResult {
  pushed: number
  pulled: number
  skipped?: string
}

/** Push local changes, pull remote ones. The phone wins on conflicts (single writer). */
export function syncNow(): Promise<SyncResult> {
  running ??= doSync().finally(() => (running = null))
  return running
}

async function doSync(): Promise<SyncResult> {
  if (!supabase) return { pushed: 0, pulled: 0, skipped: "não configurada" }
  if (typeof navigator !== "undefined" && !navigator.onLine) return { pushed: 0, pulled: 0, skipped: "sem internet" }
  const { data: session } = await supabase.auth.getSession()
  const user = session.session?.user
  if (!user) return { pushed: 0, pulled: 0, skipped: "não conectado" }

  // 1. Push
  const dirtyExp = await db.expenses.where("dirty").equals(1).toArray()
  const dirtyState = await db.state.where("dirty").equals(1).toArray()
  const rows = [
    ...dirtyExp.map((e) => {
      const data: Record<string, unknown> = { ...e }
      delete data.dirty
      return { id: e.id, kind: "expense" as const, data, updated_at: e.updatedAt }
    }),
    ...dirtyState.map((s) => ({ id: s.id, kind: "state" as const, data: { value: s.value }, updated_at: s.updatedAt })),
  ]
  for (let i = 0; i < rows.length; i += 200) {
    const { error } = await supabase.from("records").upsert(rows.slice(i, i + 200), { onConflict: "user_id,kind,id" })
    if (error) throw error
  }
  // Clear dirty only if nothing changed while we were pushing.
  await db.transaction("rw", db.expenses, db.state, async () => {
    for (const e of dirtyExp) {
      const cur = await db.expenses.get(e.id)
      if (cur && cur.updatedAt === e.updatedAt) await db.expenses.update(e.id, { dirty: 0 })
    }
    for (const s of dirtyState) {
      const cur = await db.state.get(s.id)
      if (cur && cur.updatedAt === s.updatedAt) await db.state.update(s.id, { dirty: 0 })
    }
  })

  // 2. Receipts
  const pending = await db.blobs.filter((b) => !b.uploaded).toArray()
  for (const b of pending) {
    if (!(await db.expenses.get(b.id))) continue // drafts stay local
    const { error } = await supabase.storage.from("receipts").upload(`${user.id}/${b.id}.jpg`, b.blob, { upsert: true, contentType: "image/jpeg" })
    if (!error) await db.blobs.update(b.id, { uploaded: 1 })
  }

  // 3. Pull
  const since = (await db.meta.get("lastPull"))?.value ?? "1970-01-01T00:00:00Z"
  const { data, error } = await supabase.from("records").select("id,kind,data,updated_at,server_updated_at").gt("server_updated_at", since).order("server_updated_at")
  if (error) throw error
  let pulled = 0
  let latest = since
  await db.transaction("rw", db.expenses, db.state, db.meta, async () => {
    for (const r of (data ?? []) as Row[]) {
      latest = r.server_updated_at > latest ? r.server_updated_at : latest
      if (r.kind === "expense") {
        const cur = await db.expenses.get(r.id)
        if (cur?.dirty === 1 || (cur && cur.updatedAt >= r.updated_at)) continue
        await db.expenses.put({ ...(r.data as unknown as Expense), dirty: 0 })
      } else {
        const cur = await db.state.get(r.id)
        if (cur?.dirty === 1 || (cur && cur.updatedAt >= r.updated_at)) continue
        await db.state.put({ id: r.id, value: String(r.data.value), updatedAt: r.updated_at, dirty: 0 })
      }
      pulled++
    }
    await db.meta.put({ key: "lastPull", value: latest })
  })
  // seeded flag: if remote has data, don't re-seed later on a new phone
  await db.meta.put({ key: "seeded-v1", value: String(Date.now()) })
  return { pushed: rows.length, pulled }
}

/** Downloads a receipt photo made on another phone. */
export async function fetchReceipt(id: string): Promise<Blob | null> {
  if (!supabase) return null
  const { data: session } = await supabase.auth.getSession()
  const uid = session.session?.user.id
  if (!uid) return null
  const { data } = await supabase.storage.from("receipts").download(`${uid}/${id}.jpg`)
  if (data) await db.blobs.put({ id, blob: data, uploaded: 1 })
  return data ?? null
}
