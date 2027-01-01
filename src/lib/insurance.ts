"use client"
import { db, notifyLocalChange } from "./db"
import { TRAVELLERS, type DocKind } from "@/data/insurance"
import { firstPageText, openPdf } from "./pdf"

// Each policy is one synced state row ("insurance:<doc id>") plus a PDF in the members-only bucket.
// The file path carries the version, so a replaced PDF can never be served from a cache.
export const INSURANCE_PREFIX = "insurance:"
export const MAX_PDF_BYTES = 10_000_000

export interface PolicyRecord {
  version: number // ms timestamp of the upload
  certificate?: string
}

export const policyBlobId = (docId: string) => `policy-${docId}`
export const policyPath = (docId: string, version: number) => `trip/policy-${docId}-${version}.pdf`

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

/** Stored files of this document older than `before`, as bucket paths. Newer ones may be an upload in progress on the other phone. */
export function stalePolicyPaths(names: string[], docId: string, before: number): string[] {
  const re = new RegExp(`^policy-${docId}-(\\d+)\\.pdf$`)
  return names.filter((n) => Number(re.exec(n)?.[1] ?? Infinity) < before).map((n) => `trip/${n}`)
}

async function put(docId: string, value: string, updatedAt: number, blob?: Blob) {
  await db.transaction("rw", db.state, db.blobs, async () => {
    await db.state.put({ id: INSURANCE_PREFIX + docId, value, updatedAt, dirty: 1 })
    if (blob) await db.blobs.put({ id: policyBlobId(docId), blob, version: updatedAt, uploaded: 0 })
    else await db.blobs.delete(policyBlobId(docId))
  })
  notifyLocalChange()
}

/**
 * Number to quote on the phone. SulAmérica: the policy number, then the certificate number (policy number plus a suffix).
 * Mastercard: the ticket number, e.g. 12345-0001-69-123456789, sometimes with stray spaces in the PDF text.
 */
export function findCertificate(text: string): string | undefined {
  const ticket = /\b\d{5} ?- ?\d{4} ?- ?\d{2} ?- ?\d{9}\b/.exec(text)?.[0].replace(/ /g, "")
  return ticket ?? /\b(\d{6,})\s+(\1\d+)\b/.exec(text)?.[2]
}

/** Which slot a PDF belongs to, from its first page. Undefined when the kind or the traveller is not clear. */
export function identifyDoc(text: string): string | undefined {
  const t = text.replace(/\s+/g, " ")
  const kind: DocKind | undefined = /Certificate of Eligibility|Certificado de Elegibilidade/i.test(t)
    ? "elegibilidade"
    : /SULAM[ÉE]RICA VIAGEM/i.test(t)
      ? "sulamerica"
      : /BILHETE/i.test(t) && /AIG Seguros/i.test(t)
        ? "bilhete"
        : undefined
  const people = TRAVELLERS.filter((p) => new RegExp(`\\b${p.name}\\b`, "i").test(t))
  if (!kind || people.length !== 1) return undefined
  return people[0].policies.flatMap((p) => p.docs).find((d) => d.kind === kind)?.id
}

async function readPdf(file: Blob) {
  if (file.size > MAX_PDF_BYTES) throw new Error("PDF grande demais (máximo 10 MB).")
  try {
    const { doc, close } = await openPdf(file)
    try {
      return await firstPageText(doc)
    } finally {
      close()
    }
  } catch {
    throw new Error("Não consegui abrir esse arquivo. Ele é mesmo um PDF, sem senha?")
  }
}

/** Saves a PDF in the given slot, or in the one its content points to. Returns the slot used. */
export async function savePolicy(file: Blob, docId?: string): Promise<string> {
  const text = await readPdf(file)
  const id = docId ?? identifyDoc(text)
  if (!id) throw new Error("Não reconheci esse PDF. Abra o seguro abaixo e adicione no lugar certo.")
  const version = Date.now()
  await put(id, JSON.stringify({ version, certificate: findCertificate(text) }), version, new Blob([file], { type: "application/pdf" }))
  return id
}

export async function removePolicy(docId: string) {
  await put(docId, "", Date.now())
}
