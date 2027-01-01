"use client"
import { db, notifyLocalChange } from "./db"
import { extractCertificate, openPdf } from "./pdf"

// Each policy is one synced state row ("insurance:<person>") plus a PDF in the members-only bucket.
// The file path carries the version, so a replaced PDF can never be served from a cache.
export const INSURANCE_PREFIX = "insurance:"
export const MAX_PDF_BYTES = 10_000_000

export interface PolicyRecord {
  version: number // ms timestamp of the upload
  certificate?: string
}

export const policyBlobId = (person: string) => `policy-${person}`
export const policyPath = (person: string, version: number) => `trip/policy-${person}-${version}.pdf`

/** Empty or unreadable value = no policy (an empty value is how a removal is synced). */
export function parsePolicyRecord(value?: string): PolicyRecord | null {
  if (!value) return null
  try {
    const r = JSON.parse(value) as PolicyRecord
    return typeof r.version === "number" ? r : null
  } catch {
    return null
  }
}

/** Stored files of this person older than `before`, as bucket paths. Newer ones may be an upload in progress on the other phone. */
export function stalePolicyPaths(names: string[], person: string, before: number): string[] {
  const re = new RegExp(`^policy-${person}-(\\d+)\\.pdf$`)
  return names.filter((n) => Number(re.exec(n)?.[1] ?? Infinity) < before).map((n) => `trip/${n}`)
}

async function put(person: string, value: string, updatedAt: number, blob?: Blob) {
  await db.transaction("rw", db.state, db.blobs, async () => {
    await db.state.put({ id: INSURANCE_PREFIX + person, value, updatedAt, dirty: 1 })
    if (blob) await db.blobs.put({ id: policyBlobId(person), blob, version: updatedAt, uploaded: 0 })
    else await db.blobs.delete(policyBlobId(person))
  })
  notifyLocalChange()
}

export async function savePolicy(person: string, file: Blob) {
  if (file.size > MAX_PDF_BYTES) throw new Error("PDF grande demais (máximo 10 MB).")
  let certificate: string | undefined
  try {
    const { doc, close } = await openPdf(file)
    try {
      certificate = await extractCertificate(doc)
    } finally {
      close()
    }
  } catch {
    throw new Error("Não consegui abrir esse arquivo. Ele é mesmo um PDF, sem senha?")
  }
  const version = Date.now()
  await put(person, JSON.stringify({ version, certificate }), version, new Blob([file], { type: "application/pdf" }))
}

export async function removePolicy(person: string) {
  await put(person, "", Date.now())
}
