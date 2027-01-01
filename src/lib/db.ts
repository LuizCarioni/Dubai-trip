"use client"
import Dexie, { type EntityTable } from "dexie"
import { RETIRED_SEEDS, SEED_EXPENSES, shouldRetire } from "@/data/trip"
import { DEFAULT_RATES } from "./money"
import type { Draft, Expense, Settings, WishStatus } from "./types"

/** Small per-item state that overrides the static trip data (done flags, wishlist status, checklist ticks). */
export interface ItemState {
  id: string // e.g. "plan:d2-burj", "wish:R-3FILS", "check:c-pid", "fav:b1"
  value: string // "1" / WishStatus
  updatedAt: number
  dirty?: 0 | 1
}

export interface Blob_ {
  id: string // expense id or draft id
  blob: Blob
  uploaded?: 0 | 1
  /** Insurance PDFs only: matches the version in the synced record */
  version?: number
}

export class TripDB extends Dexie {
  expenses!: EntityTable<Expense, "id">
  state!: EntityTable<ItemState, "id">
  settings!: EntityTable<Settings, "id">
  drafts!: EntityTable<Draft, "id">
  blobs!: EntityTable<Blob_, "id">
  meta!: EntityTable<{ key: string; value: string }, "key">

  constructor() {
    super("dubai-trip")
    this.version(1).stores({
      expenses: "id, at, category, method, phase, dirty, updatedAt",
      state: "id, dirty",
      settings: "id",
      drafts: "id, createdAt",
      blobs: "id, uploaded",
      meta: "key",
    })
  }
}

export const db = new TripDB()

// Lets the sync module push right after a local edit without db.ts importing sync.ts.
let onLocalChange: (() => void) | null = null
export function setLocalChangeListener(fn: (() => void) | null) {
  onLocalChange = fn
}
const changed = () => onLocalChange?.()
export const notifyLocalChange = changed

export const DEFAULT_SETTINGS: Settings = {
  id: "settings",
  usdAed: DEFAULT_RATES.usdAed,
  usdBrl: DEFAULT_RATES.usdBrl,
  displayCurrency: "AED",
  defaultCurrency: "AED",
  defaultMethod: "Arq card",
}

// Seeds that phones running the first version already received under the old "seeded-v1" flag.
const LEGACY_SEEDS = ["seed-st-gh", "seed-st-bas", "seed-a-burj", "seed-a-hadheerah"]

/** Seeds each prepaid booking once per phone, so seeds added later still arrive. Safe to call on every start. */
export async function ensureSeeded() {
  await db.transaction("rw", db.expenses, db.meta, async () => {
    const legacy = !!(await db.meta.get("seeded-v1"))
    for (const e of SEED_EXPENSES) {
      const key = `seed:${e.id}`
      if (await db.meta.get(key)) continue
      if (legacy && LEGACY_SEEDS.includes(e.id)) {
        await db.meta.put({ key, value: "legacy" })
        continue
      }
      // A deleted seed stays as a tombstone, so it is never brought back.
      // updatedAt 1 = oldest possible: any real edit from either phone wins, and the server ignores it if the row exists.
      if (!(await db.expenses.get(e.id))) await db.expenses.put({ ...e, updatedAt: 1, dirty: 1 })
      await db.meta.put({ key, value: String(Date.now()) })
    }
    // Cancelled bookings: delete their seed if it is still the original charge. Checked on every
    // start, so a row that only arrives later through sync is removed on the next start.
    for (const r of RETIRED_SEEDS) {
      const e = await db.expenses.get(r.id)
      if (e && shouldRetire(e)) await db.expenses.put({ ...e, deleted: 1, updatedAt: Date.now(), dirty: 1 })
    }
  })
}

export async function getSettings(): Promise<Settings> {
  return { ...DEFAULT_SETTINGS, ...((await db.settings.get("settings")) ?? {}) }
}

export async function saveSettings(patch: Partial<Settings>) {
  const cur = await getSettings()
  await db.settings.put({ ...cur, ...patch, id: "settings" })
}

export async function saveExpense(e: Omit<Expense, "updatedAt" | "dirty">) {
  // New expenses freeze today's rates; edits keep the rates they were saved with.
  let rates = e.rates
  if (!rates) {
    const s = await getSettings()
    rates = { usdAed: s.usdAed, usdBrl: s.usdBrl }
  }
  await db.expenses.put({ ...e, rates, updatedAt: Date.now(), dirty: 1 })
  changed()
}

export async function deleteExpense(id: string) {
  const e = await db.expenses.get(id)
  if (e) await db.expenses.put({ ...e, deleted: 1, updatedAt: Date.now(), dirty: 1 })
  changed()
}

export async function setState(id: string, value: string) {
  await db.state.put({ id, value, updatedAt: Date.now(), dirty: 1 })
  changed()
}

export type { WishStatus }

export function newId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36)
}
