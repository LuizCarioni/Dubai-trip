"use client"
import { useEffect, useRef, useState } from "react"
import { Camera, Loader2, Paperclip, Plus, Sparkles, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer"
import { Textarea } from "@/components/ui/textarea"
import { ExpenseForm, fromFormValue, toFormValue, type FormValue } from "@/components/expense-form"
import { db, deleteExpense, getSettings, newId, saveExpense, saveSettings } from "@/lib/db"
import { useOnline, useSettings } from "@/lib/hooks"
import { convert, expenseValue, fmt, phaseFor } from "@/lib/money"
import { parseText, type ParsedExpense } from "@/lib/parse"
import { dubaiNow, dubaiStamp } from "@/lib/time"
import { CATEGORY_LABEL, type Expense } from "@/lib/types"

type Stage = "input" | "loading" | "preview"

/** Shrinks a photo to <=1600px JPEG so it uploads fast on roaming data. */
async function compress(file: Blob): Promise<Blob> {
  const bmp = await createImageBitmap(file)
  const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height))
  const canvas = document.createElement("canvas")
  canvas.width = Math.round(bmp.width * scale)
  canvas.height = Math.round(bmp.height * scale)
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height)
  return new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error("compress failed"))), "image/jpeg", 0.8))
}

function blobToBase64(b: Blob): Promise<string> {
  return new Promise((res, rej) => {
    const r = new FileReader()
    r.onload = () => res(String(r.result).split(",")[1] ?? "")
    r.onerror = () => rej(r.error)
    r.readAsDataURL(b)
  })
}

async function callGemini(payload: { text?: string; image?: Blob }): Promise<ParsedExpense> {
  const s = await getSettings()
  const res = await fetch("/api/parse", {
    method: "POST",
    headers: { "content-type": "application/json", ...(s.passcode ? { "x-app-passcode": s.passcode } : {}) },
    body: JSON.stringify({
      text: payload.text,
      image: payload.image ? await blobToBase64(payload.image) : undefined,
      mimeType: payload.image?.type || "image/jpeg",
      today: dubaiNow().date,
    }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error ?? `HTTP ${res.status}`)
  return data as ParsedExpense
}

export function AddExpenseButton({ variant = "icon" }: { variant?: "icon" | "fab" }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      {variant === "icon" ? (
        <Button size="icon" className="rounded-full" aria-label="Adicionar gasto" onClick={() => setOpen(true)}>
          <Plus className="size-5" />
        </Button>
      ) : (
        <Button size="lg" className="fixed bottom-20 right-4 z-40 size-14 rounded-full shadow-lg" aria-label="Adicionar gasto" onClick={() => setOpen(true)}>
          <Plus className="size-6" />
        </Button>
      )}
      <ExpenseDrawer open={open} onOpenChange={setOpen} />
    </>
  )
}

/**
 * One drawer for: new expense (text / photo / manual), a queued draft, or editing an existing expense.
 */
export function ExpenseDrawer({
  open,
  onOpenChange,
  editing,
  draftId,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  editing?: Expense
  draftId?: string
}) {
  const s = useSettings()
  const online = useOnline()
  const [stage, setStage] = useState<Stage>("input")
  const [text, setText] = useState("")
  const [form, setForm] = useState<FormValue | null>(null)
  const [image, setImage] = useState<Blob | null>(null)
  const [parsed, setParsed] = useState<ParsedExpense | null>(null)
  const [candidates, setCandidates] = useState<Expense[]>([])
  const [source, setSource] = useState<Expense["source"]>("manual")
  const fileRef = useRef<HTMLInputElement>(null)
  const defaults = { currency: s.defaultCurrency, method: s.defaultMethod, category: s.lastCategory }

  // Reset every time the drawer opens.
  useEffect(() => {
    if (!open) return
    setText("")
    setImage(null)
    setParsed(null)
    setCandidates([])
    if (editing) {
      setForm(toFormValue(editing, defaults))
      setSource(editing.source)
      setStage("preview")
    } else if (draftId) {
      void runDraft(draftId)
    } else {
      setForm(null)
      setStage("input")
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editing?.id, draftId])

  async function runDraft(id: string) {
    const d = await db.drafts.get(id)
    const blob = (await db.blobs.get(id))?.blob ?? null
    if (!d) return onOpenChange(false)
    setText(d.text ?? "")
    setImage(blob)
    await parse({ text: d.text, image: blob ?? undefined })
  }

  async function findCandidates(p: ParsedExpense) {
    if (!p.isCardScreenshot || !p.chargedAmount || !p.chargedCurrency) return []
    const day = p.date ?? dubaiNow().date
    const chargedUsd = convert(p.chargedAmount, p.chargedCurrency, "USD", s)
    const all = await db.expenses.filter((e) => !e.deleted && e.chargedAmount == null).toArray()
    return all
      .filter((e) => Math.abs(Date.parse(e.at.slice(0, 10)) - Date.parse(day)) <= 86400000)
      .map((e) => ({ e, diff: Math.abs(expenseValue(e, "USD", s) - chargedUsd) / chargedUsd }))
      .filter((x) => x.diff < 0.15)
      .sort((a, b) => a.diff - b.diff)
      .slice(0, 3)
      .map((x) => x.e)
  }

  async function parse(input: { text?: string; image?: Blob }) {
    setStage("loading")
    let p: ParsedExpense | null = null
    if (online) {
      try {
        p = await callGemini(input)
        setSource(input.image ? "photo" : "text")
      } catch (e) {
        if (input.image) toast.error(`Não consegui ler a foto: ${(e as Error).message}`)
        else toast(`Usei o leitor offline (${(e as Error).message})`)
      }
    }
    if (!p && input.text) {
      p = parseText(input.text, defaults)
      setSource("text")
    }
    if (!p) {
      p = { note: input.text ?? "" }
      setSource(input.image ? "photo" : "manual")
    }
    const at = p.date ? `${p.date}T${p.time ?? "12:00"}` : dubaiStamp()
    setParsed(p)
    setCandidates(await findCandidates(p))
    setForm(
      toFormValue(
        {
          at,
          amount: p.amount,
          currency: p.currency,
          category: p.category,
          method: p.method,
          note: p.note || p.merchant || "",
          chargedAmount: p.chargedAmount,
          chargedCurrency: p.chargedCurrency,
        },
        defaults,
      ),
    )
    setStage("preview")
  }

  async function onPhoto(file?: File) {
    if (!file) return
    const blob = await compress(file).catch(() => file)
    setImage(blob)
    if (!online) {
      const id = newId()
      await db.drafts.put({ id, createdAt: Date.now(), text: text || undefined, hasImage: true })
      await db.blobs.put({ id, blob })
      toast.success("Sem sinal: foto salva como rascunho. Leia em Gastos quando tiver internet.")
      onOpenChange(false)
      return
    }
    await parse({ text: text || undefined, image: blob })
  }

  async function save() {
    if (!form) return
    const v = fromFormValue(form)
    const id = editing?.id ?? newId()
    const phase = editing?.bookingId ? editing.phase : phaseFor(v.at)
    await saveExpense({
      ...(editing ?? {}),
      id,
      ...v,
      phase,
      source: editing?.source ?? source,
      hasReceipt: editing?.hasReceipt || !!image,
    })
    if (image && !editing) await db.blobs.put({ id, blob: image })
    if (draftId) {
      await db.drafts.delete(draftId)
      await db.blobs.delete(draftId)
    }
    await saveSettings({ lastCategory: v.category })
    toast.success(`Salvo: ${fmt(v.amount, v.currency)} · ${CATEGORY_LABEL[v.category]}`)
    onOpenChange(false)
  }

  async function attachTo(e: Expense) {
    if (!parsed?.chargedAmount || !parsed.chargedCurrency) return
    await saveExpense({ ...e, chargedAmount: parsed.chargedAmount, chargedCurrency: parsed.chargedCurrency })
    if (draftId) {
      await db.drafts.delete(draftId)
      await db.blobs.delete(draftId)
    }
    toast.success(`Cobrança de ${fmt(parsed.chargedAmount, parsed.chargedCurrency)} adicionada a "${e.note || CATEGORY_LABEL[e.category]}"`)
    onOpenChange(false)
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} repositionInputs={false}>
      <DrawerContent className="max-h-[92dvh]">
        <DrawerHeader className="text-left">
          <DrawerTitle>{editing ? "Editar gasto" : stage === "preview" ? "Confira e salve" : "Novo gasto"}</DrawerTitle>
          <DrawerDescription>
            {editing ? "Altere o que quiser e salve." : stage === "preview" ? "Nada é salvo até você tocar em Salvar." : "Digite, fotografe o recibo ou mande o print do Arq."}
          </DrawerDescription>
        </DrawerHeader>
        <div className="overflow-y-auto px-4 pb-6">
          {stage === "input" && (
            <div className="space-y-3">
              <Textarea
                autoFocus
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="45 aed táxi para a marina"
                rows={2}
                className="text-base"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey && text.trim()) {
                    e.preventDefault()
                    void parse({ text })
                  }
                }}
              />
              <div className="grid grid-cols-2 gap-2">
                <Button size="lg" disabled={!text.trim()} onClick={() => parse({ text })}>
                  <Sparkles className="size-4" /> Ler texto
                </Button>
                <Button size="lg" variant="outline" onClick={() => fileRef.current?.click()}>
                  <Camera className="size-4" /> Foto
                </Button>
              </div>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => onPhoto(e.target.files?.[0])} />
              <Button
                variant="ghost"
                className="w-full"
                onClick={() => {
                  setForm(toFormValue({ at: dubaiStamp() }, defaults))
                  setSource("manual")
                  setStage("preview")
                }}
              >
                Preencher manualmente
              </Button>
              {!online && <p className="text-center text-xs text-muted-foreground">Sem sinal: o texto usa o leitor offline e as fotos ficam como rascunho.</p>}
            </div>
          )}

          {stage === "loading" && (
            <div className="flex flex-col items-center gap-2 py-12 text-muted-foreground">
              <Loader2 className="size-6 animate-spin" />
              Lendo…
            </div>
          )}

          {stage === "preview" && form && (
            <ExpenseForm
              value={form}
              onChange={setForm}
              onSubmit={save}
              submitLabel={editing ? "Salvar alterações" : "Salvar gasto"}
              extra={
                <>
                  {image && (
                    <p className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Paperclip className="size-3" /> A foto fica guardada com este gasto
                    </p>
                  )}
                  {candidates.length > 0 && (
                    <div className="space-y-2 rounded-lg bg-accent p-3">
                      <p className="text-sm font-medium">Print do cartão de um gasto já lançado?</p>
                      {candidates.map((c) => (
                        <Button key={c.id} type="button" variant="outline" className="h-auto w-full justify-start py-2 text-left" onClick={() => attachTo(c)}>
                          Juntar a {fmt(c.amount, c.currency)} · {c.note || CATEGORY_LABEL[c.category]}
                        </Button>
                      ))}
                    </div>
                  )}
                  {editing && (
                    <Button
                      type="button"
                      variant="ghost"
                      className="w-full text-destructive"
                      onClick={async () => {
                        await deleteExpense(editing.id)
                        toast("Gasto apagado")
                        onOpenChange(false)
                      }}
                    >
                      <Trash2 className="size-4" /> Apagar
                    </Button>
                  )}
                </>
              }
            />
          )}
        </div>
      </DrawerContent>
    </Drawer>
  )
}
