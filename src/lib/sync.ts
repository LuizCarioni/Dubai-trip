"use client"
import { db, setLocalChangeListener } from "./db"
import { INSURANCE_PREFIX, parsePolicyRecord, policyBlobId, policyPath, stalePolicyPaths } from "./insurance"
import { supabase } from "./supabase"
import type { Expense } from "./types"

export const syncConfigured = !!supabase

type Row = { id: string; kind: "expense" | "state"; data: Record<string, unknown>; updated_at: number; server_updated_at: string }

let running: Promise<SyncResult> | null = null
let again = false
let memberChecked = false

export interface SyncResult {
  pushed: number
  pulled: number
  skipped?: string
}

/** Push local changes, pull remote ones. Shared trip: last write wins per record (by the editing phone's clock). */
export function syncNow(): Promise<SyncResult> {
  if (running) {
    again = true // something changed mid-sync: run once more right after
    return running
  }
  running = doSync().finally(() => {
    running = null
    if (again) {
      again = false
      syncNow().catch(() => {})
    }
  })
  return running
}

let timer: ReturnType<typeof setTimeout> | undefined
/** Debounced sync, used after local edits and remote change notifications. */
export function syncSoon(ms = 1500) {
  clearTimeout(timer)
  timer = setTimeout(() => syncNow().catch(() => {}), ms)
}

/** Keeps both phones in step: sync after every local edit, on live changes from the other phone, on resume and every 5 min. */
export function startLiveSync(): () => void {
  if (!supabase) return () => {}
  const sb = supabase
  const run = () => syncNow().catch(() => {})
  setLocalChangeListener(() => syncSoon())
  const onVisible = () => document.visibilityState === "visible" && run()
  window.addEventListener("online", run)
  document.addEventListener("visibilitychange", onVisible)
  const t = setInterval(run, 5 * 60_000)
  const channel = sb
    .channel("trip-records")
    .on("postgres_changes", { event: "*", schema: "public", table: "trip_records" }, () => syncSoon(500))
    .subscribe()
  const { data: auth } = sb.auth.onAuthStateChange((event) => {
    if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED") {
      memberChecked = false
      void sb.realtime.setAuth().catch(() => {})
      run()
    }
  })
  run()
  return () => {
    setLocalChangeListener(null)
    window.removeEventListener("online", run)
    document.removeEventListener("visibilitychange", onVisible)
    clearInterval(t)
    sb.removeChannel(channel)
    auth.subscription.unsubscribe()
  }
}

async function doSync(): Promise<SyncResult> {
  if (!supabase) return { pushed: 0, pulled: 0, skipped: "não configurada" }
  if (typeof navigator !== "undefined" && !navigator.onLine) return { pushed: 0, pulled: 0, skipped: "sem internet" }
  const { data: session } = await supabase.auth.getSession()
  const user = session.session?.user
  if (!user) return { pushed: 0, pulled: 0, skipped: "não conectado" }
  if (!memberChecked) {
    const { data: ok, error } = await supabase.rpc("is_trip_member")
    if (error) throw error
    if (!ok) return { pushed: 0, pulled: 0, skipped: `${user.email} não está na lista da viagem (trip_members)` }
    memberChecked = true
  }

  // 0. Insurance PDFs go up before their records, so the other phone finds the file when it reads the record.
  await uploadPolicies()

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
    const { error } = await supabase.from("trip_records").upsert(rows.slice(i, i + 200), { onConflict: "kind,id" })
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
    const { error } = await supabase.storage.from("receipts").upload(`trip/${b.id}.jpg`, b.blob, { upsert: true, contentType: "image/jpeg" })
    if (!error) await db.blobs.update(b.id, { uploaded: 1 })
  }

  // 3. Pull
  const since = (await db.meta.get("lastPull"))?.value ?? "1970-01-01T00:00:00Z"
  const { data, error } = await supabase.from("trip_records").select("id,kind,data,updated_at,server_updated_at").gt("server_updated_at", since).order("server_updated_at")
  if (error) throw error
  let pulled = 0
  let latest = since
  await db.transaction("rw", db.expenses, db.state, db.meta, async () => {
    for (const r of (data ?? []) as Row[]) {
      latest = r.server_updated_at > latest ? r.server_updated_at : latest
      if (r.kind === "expense") {
        const cur = await db.expenses.get(r.id)
        if (cur && cur.updatedAt >= r.updated_at) continue // ours is newer (or the same); it wins
        await db.expenses.put({ ...(r.data as unknown as Expense), dirty: 0 })
      } else {
        const cur = await db.state.get(r.id)
        if (cur && cur.updatedAt >= r.updated_at) continue
        await db.state.put({ id: r.id, value: String(r.data.value), updatedAt: r.updated_at, dirty: 0 })
      }
      pulled++
    }
    await db.meta.put({ key: "lastPull", value: latest })
  })

  // 4. Insurance PDFs: fetch what the other phone added (kept for offline use) and drop replaced files.
  await downloadPolicies()
  for (const s of dirtyState) if (s.id.startsWith(INSURANCE_PREFIX)) await cleanPolicyFiles(s.id.slice(INSURANCE_PREFIX.length))
  return { pushed: rows.length, pulled }
}

async function uploadPolicies() {
  for (const b of await db.blobs.filter((b) => b.version !== undefined && !b.uploaded).toArray()) {
    const person = b.id.slice(policyBlobId("").length)
    const { error } = await supabase!.storage.from("receipts").upload(policyPath(person, b.version!), b.blob, { upsert: true, contentType: "application/pdf" })
    if (error) continue // still marked as not sent; retried on the next sync
    await db.transaction("rw", db.blobs, async () => {
      if ((await db.blobs.get(b.id))?.version === b.version) await db.blobs.update(b.id, { uploaded: 1 })
    })
  }
}

async function downloadPolicies() {
  for (const s of await db.state.where("id").startsWith(INSURANCE_PREFIX).toArray()) {
    const id = policyBlobId(s.id.slice(INSURANCE_PREFIX.length))
    const version = parsePolicyRecord(s.value)?.version
    if ((await db.blobs.get(id))?.version === version) continue
    const file = version === undefined ? null : (await supabase!.storage.from("receipts").download(policyPath(s.id.slice(INSURANCE_PREFIX.length), version))).data
    await db.transaction("rw", db.state, db.blobs, async () => {
      if ((await db.state.get(s.id))?.value !== s.value) return // changed while downloading
      if (version === undefined) await db.blobs.delete(id)
      else if (file) await db.blobs.put({ id, blob: file, version, uploaded: 1 })
    })
  }
}

/** Best effort: removes this person's older PDFs from the bucket after a replace or removal. */
async function cleanPolicyFiles(person: string) {
  const s = await db.state.get(INSURANCE_PREFIX + person)
  if (!s) return
  const bucket = supabase!.storage.from("receipts")
  const { data } = await bucket.list("trip", { search: `policy-${person}-`, limit: 100 })
  const stale = stalePolicyPaths((data ?? []).map((f) => f.name), person, parsePolicyRecord(s.value)?.version ?? s.updatedAt)
  if (stale.length) await bucket.remove(stale)
}

/** Downloads a receipt photo made on another phone. */
export async function fetchReceipt(id: string): Promise<Blob | null> {
  if (!supabase) return null
  const { data } = await supabase.storage.from("receipts").download(`trip/${id}.jpg`)
  if (data) await db.blobs.put({ id, blob: data, uploaded: 1 })
  return data ?? null
}
