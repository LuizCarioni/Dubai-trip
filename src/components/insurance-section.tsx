"use client"
import { useEffect, useRef, useState } from "react"
import { AlertTriangle, FileText, Loader2, Phone, Share, ShieldCheck, Trash2, Upload } from "lucide-react"
import { toast } from "sonner"
import { useLiveQuery } from "dexie-react-hooks"
import { CopyRef } from "@/components/copy-ref"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { POLICIES, type Policy } from "@/data/insurance"
import { db } from "@/lib/db"
import { useStateMap } from "@/lib/hooks"
import { INSURANCE_PREFIX, parsePolicyRecord, policyBlobId, removePolicy, savePolicy } from "@/lib/insurance"
import { openPdf, preloadPdf } from "@/lib/pdf"
import { formatWhen } from "@/lib/time"

function PolicyViewer({ name, blob, onClose }: { name: string; blob: Blob; onClose: () => void }) {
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

  async function share() {
    const file = new File([blob], `seguro-${name.toLowerCase()}.pdf`, { type: "application/pdf" })
    if (navigator.canShare?.({ files: [file] })) return void navigator.share({ files: [file] }).catch(() => {})
    const a = document.createElement("a")
    a.href = URL.createObjectURL(blob)
    a.download = file.name
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="flex h-[88dvh] flex-col gap-3 p-4">
        <DialogTitle className="text-base">Seguro de {name}</DialogTitle>
        <DialogDescription>Toque na página para {zoom ? "reduzir" : "ampliar"}.</DialogDescription>
        <div className="min-h-0 flex-1 overflow-auto rounded-md border">
          {state === "loading" && <Loader2 className="mx-auto mt-10 size-6 animate-spin text-muted-foreground" />}
          {state === "error" && <p className="p-4 text-sm">Não consegui abrir o PDF aqui. Use o botão abaixo para abrir em outro app.</p>}
          <div ref={box} onClick={() => setZoom((z) => !z)} className={zoom ? "w-[300%]" : "w-full"} />
        </div>
        <Button variant="outline" onClick={share}>
          <Share className="size-4" /> Compartilhar ou salvar
        </Button>
      </DialogContent>
    </Dialog>
  )
}

function PolicyCard({ policy: p, value }: { policy: Policy; value?: string }) {
  const record = parsePolicyRecord(value)
  const stored = useLiveQuery(() => db.blobs.get(policyBlobId(p.person)), [p.person])
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [open, setOpen] = useState(false)
  const hasFile = !!stored
  useEffect(() => {
    if (hasFile) preloadPdf().catch(() => {})
  }, [hasFile])

  async function add(file?: File) {
    if (!file) return
    setBusy(true)
    try {
      await savePolicy(p.person, file)
      toast.success("PDF salvo")
    } catch (e) {
      toast.error((e as Error).message)
    } finally {
      setBusy(false)
      if (input.current) input.current.value = ""
    }
  }

  return (
    <Card className="gap-3 py-4">
      <CardHeader className="px-4">
        <CardTitle className="flex items-center gap-2 text-base leading-snug">
          <ShieldCheck className="size-4 text-primary" /> {p.name}
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          {p.insurer ?? "Dados da apólice ainda não adicionados"}
          {p.start && p.end && <span className="block">{formatWhen(p.start)} → {formatWhen(p.end)}</span>}
        </p>
      </CardHeader>
      <CardContent className="space-y-3 px-4">
        {record?.certificate && <CopyRef value={record.certificate} label="Certificado" />}
        {p.phone && (
          <Button asChild className="w-full">
            <a href={`tel:${p.phone.replace(/\s/g, "")}`}>
              <Phone className="size-4" /> Acionar o seguro: {p.phone}
            </a>
          </Button>
        )}
        <input ref={input} type="file" accept="application/pdf" className="hidden" aria-label={`PDF do seguro de ${p.name}`} onChange={(e) => add(e.target.files?.[0])} />
        {stored ? (
          <>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setOpen(true)}>
                <FileText className="size-4" /> Ver PDF
              </Button>
              <Button variant="outline" size="icon" aria-label={`Trocar o PDF de ${p.name}`} disabled={busy} onClick={() => input.current?.click()}>
                {busy ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
              </Button>
              <Button
                variant="outline"
                size="icon"
                aria-label={`Remover o PDF de ${p.name}`}
                onClick={() => window.confirm(`Remover o PDF do seguro de ${p.name} dos dois celulares?`) && removePolicy(p.person)}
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
          <Button variant="outline" className="w-full" disabled={busy} onClick={() => input.current?.click()}>
            {busy ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />} Adicionar PDF da apólice
          </Button>
        )}
        {p.warnings?.map((w) => (
          <p key={w} className="flex gap-1.5 rounded-md bg-accent px-2 py-1.5 text-sm">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>{w}</span>
          </p>
        ))}
        {p.coverages && (
          <details className="text-sm">
            <summary className="cursor-pointer font-medium">Coberturas</summary>
            <dl className="mt-2 space-y-1.5">
              {p.coverages.map((c) => (
                <div key={c.label} className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">{c.label}</dt>
                  <dd className="shrink-0 font-medium">{c.limit}</dd>
                </div>
              ))}
            </dl>
            {p.assistance && <p className="mt-2 text-xs text-muted-foreground">Assistências: {p.assistance.join(", ")}.</p>}
          </details>
        )}
      </CardContent>
      {open && stored && <PolicyViewer name={p.name} blob={stored.blob} onClose={() => setOpen(false)} />}
    </Card>
  )
}

export function InsuranceSection() {
  const values = useStateMap(INSURANCE_PREFIX)
  return (
    <section className="space-y-3">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Seguro viagem</h2>
      {POLICIES.map((p) => <PolicyCard key={p.person} policy={p} value={values[p.person]} />)}
    </section>
  )
}
