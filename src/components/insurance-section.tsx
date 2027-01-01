"use client"
import { useEffect, useRef, useState } from "react"
import { AlertTriangle, ChevronDown, Download, FileText, Loader2, Phone, ShieldCheck, Trash2, Upload } from "lucide-react"
import { toast } from "sonner"
import { useLiveQuery } from "dexie-react-hooks"
import { CopyRef } from "@/components/copy-ref"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { TRAVELLERS, type Policy, type PolicyDoc, type Traveller } from "@/data/insurance"
import { db } from "@/lib/db"
import { useStateMap } from "@/lib/hooks"
import { INSURANCE_PREFIX, parsePolicyRecord, policyBlobId, removePolicy, savePolicy } from "@/lib/insurance"
import { openPdf, preloadPdf } from "@/lib/pdf"
import { formatWhen } from "@/lib/time"

/** iPhone: share sheet (Salvar em Arquivos, AirDrop, WhatsApp). Elsewhere: plain download. */
async function downloadPdf(blob: Blob, name: string) {
  const file = new File([blob], name, { type: "application/pdf" })
  if (navigator.canShare?.({ files: [file] })) return void navigator.share({ files: [file] }).catch(() => {})
  const a = document.createElement("a")
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

function PolicyViewer({ title, blob, onDownload, onClose }: { title: string; blob: Blob; onDownload: () => void; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<"loading" | "ready" | "error">("loading")
  const [zoom, setZoom] = useState(false)

  useEffect(() => {
    let cancelled = false
    let close: (() => void) | undefined
    ;(async () => {
      const pdf = await openPdf(blob)
      close = pdf.close
      for (let n = 1; n <= pdf.doc.numPages && !cancelled; n++) {
        const page = await pdf.doc.getPage(n)
        // About 3x a phone's width, so the small print stays sharp when zoomed.
        const viewport = page.getViewport({ scale: 1200 / page.getViewport({ scale: 1 }).width })
        const canvas = document.createElement("canvas")
        canvas.width = viewport.width
        canvas.height = viewport.height
        canvas.className = "block h-auto w-full border-b bg-white"
        await page.render({ canvas, viewport }).promise
        if (cancelled) break
        box.current?.append(canvas)
        setState("ready")
      }
    })().catch(() => !cancelled && setState("error"))
      .finally(() => cancelled && close?.())
    const node = box.current
    return () => {
      cancelled = true
      close?.()
      node?.replaceChildren()
    }
  }, [blob])

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="flex h-[88dvh] flex-col gap-3 p-4">
        <DialogTitle className="text-base">{title}</DialogTitle>
        <DialogDescription>Toque na página para {zoom ? "reduzir" : "ampliar"}.</DialogDescription>
        <div className="min-h-0 flex-1 overflow-auto rounded-md border">
          {state === "loading" && <Loader2 className="mx-auto mt-10 size-6 animate-spin text-muted-foreground" />}
          {state === "error" && <p className="p-4 text-sm">Não consegui abrir o PDF aqui. Use o botão abaixo para abrir em outro app.</p>}
          <div ref={box} onClick={() => setZoom((z) => !z)} className={zoom ? "w-[300%]" : "w-full"} />
        </div>
        <Button variant="outline" onClick={onDownload}>
          <Download className="size-4" /> Baixar
        </Button>
      </DialogContent>
    </Dialog>
  )
}

function DocRow({ doc, owner, value }: { doc: PolicyDoc; owner: string; value?: string }) {
  const record = parsePolicyRecord(value)
  const stored = useLiveQuery(() => db.blobs.get(policyBlobId(doc.id)), [doc.id])
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [open, setOpen] = useState(false)
  const title = `${doc.label} de ${owner}`

  async function add(file?: File) {
    if (!file) return
    setBusy(true)
    try {
      await savePolicy(file, doc.id)
      toast.success("PDF salvo")
    } catch (e) {
      toast.error((e as Error).message)
    } finally {
      setBusy(false)
      if (input.current) input.current.value = ""
    }
  }
  const download = () => stored && downloadPdf(stored.blob, `seguro-${doc.id}.pdf`)

  return (
    <div className="space-y-2 rounded-md border p-3">
      <p className="flex items-center gap-1.5 text-sm font-medium">
        <FileText className="size-4 text-muted-foreground" /> {doc.label}
      </p>
      {record?.certificate && <CopyRef value={record.certificate} label="Nº" />}
      <input ref={input} type="file" accept="application/pdf" className="hidden" aria-label={`PDF: ${title}`} onChange={(e) => add(e.target.files?.[0])} />
      {stored ? (
        <>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="flex-1" onClick={() => setOpen(true)}>
              Ver
            </Button>
            <Button variant="outline" size="sm" className="flex-1" aria-label={`Baixar: ${title}`} onClick={download}>
              <Download className="size-4" /> Baixar
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Remover: ${title}`}
              onClick={() => window.confirm(`Remover "${title}" dos dois celulares?`) && removePolicy(doc.id)}
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            {stored.uploaded ? "Salvo neste celular e sincronizado." : "Só neste celular por enquanto. Para o outro ver, entre em Ajustes > Sincronização."}
          </p>
        </>
      ) : record ? (
        <p className="text-sm text-muted-foreground">O PDF está chegando do outro celular. Precisa de internet.</p>
      ) : (
        <Button variant="outline" size="sm" className="w-full" disabled={busy} onClick={() => input.current?.click()}>
          {busy ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />} Adicionar PDF
        </Button>
      )}
      {open && stored && <PolicyViewer title={title} blob={stored.blob} onDownload={download} onClose={() => setOpen(false)} />}
    </div>
  )
}

function PolicyDetails({ policy: p, owner, values }: { policy: Policy; owner: string; values: Record<string, string> }) {
  const saved = p.docs.filter((d) => parsePolicyRecord(values[d.id])).length
  return (
    <details className="group border-t pt-3">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="block text-sm font-medium">{p.name}</span>
          <span className="block text-xs text-muted-foreground">
            {p.start && p.end && <>{formatWhen(p.start)} → {formatWhen(p.end)} {p.end.slice(0, 4) !== p.start.slice(0, 4) && p.end.slice(0, 4)} · </>}
            {saved} de {p.docs.length} PDF{p.docs.length > 1 && "s"}
          </span>
        </span>
        <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
      </summary>
      <div className="mt-3 space-y-3">
        {p.phone && (
          <div className="space-y-1">
            <Button asChild className="w-full">
              <a href={`tel:${p.phone.replace(/\s/g, "")}`}>
                <Phone className="size-4" /> Acionar: {p.phone}
              </a>
            </Button>
            {p.phoneNote && <p className="text-xs text-muted-foreground">{p.phoneNote}</p>}
          </div>
        )}
        {p.docs.map((d) => <DocRow key={d.id} doc={d} owner={owner} value={values[d.id]} />)}
        {p.warnings?.map((w) => (
          <p key={w} className="flex gap-1.5 rounded-md bg-accent px-2 py-1.5 text-sm">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>{w}</span>
          </p>
        ))}
        {p.coverages && (
          <dl className="space-y-1.5 text-sm">
            {p.coverages.map((c) => (
              <div key={c.label} className="flex justify-between gap-3">
                <dt className="text-muted-foreground">{c.label}</dt>
                <dd className="shrink-0 font-medium">{c.limit}</dd>
              </div>
            ))}
          </dl>
        )}
        {p.assistance && <p className="text-xs text-muted-foreground">Assistências: {p.assistance.join(", ")}.</p>}
      </div>
    </details>
  )
}

function TravellerCard({ traveller: t, values }: { traveller: Traveller; values: Record<string, string> }) {
  return (
    <Card className="gap-3 py-4">
      <CardHeader className="px-4">
        <CardTitle className="flex items-center gap-2 text-base leading-snug">
          <ShieldCheck className="size-4 text-primary" /> {t.name}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 px-4">
        {t.policies.map((p) => <PolicyDetails key={p.id} policy={p} owner={t.name} values={values} />)}
      </CardContent>
    </Card>
  )
}

export function InsuranceSection() {
  const values = useStateMap(INSURANCE_PREFIX)
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const hasFiles = Object.values(values).some((v) => parsePolicyRecord(v))
  useEffect(() => {
    if (hasFiles) preloadPdf().catch(() => {})
  }, [hasFiles])

  async function addAll(files: File[]) {
    setBusy(true)
    let saved = 0
    for (const f of files) {
      try {
        await savePolicy(f)
        saved++
      } catch (e) {
        toast.error(`${f.name}: ${(e as Error).message}`)
      }
    }
    if (saved) toast.success(saved === 1 ? "1 PDF salvo" : `${saved} PDFs salvos`)
    setBusy(false)
    if (input.current) input.current.value = ""
  }

  return (
    <section className="space-y-3">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Seguro viagem</h2>
      {TRAVELLERS.map((t) => <TravellerCard key={t.id} traveller={t} values={values} />)}
      <input ref={input} type="file" accept="application/pdf" multiple className="hidden" aria-label="PDFs do seguro" onChange={(e) => addAll(Array.from(e.target.files ?? []))} />
      <Button variant="outline" className="w-full" disabled={busy} onClick={() => input.current?.click()}>
        {busy ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />} Adicionar PDFs (pode escolher vários)
      </Button>
    </section>
  )
}
