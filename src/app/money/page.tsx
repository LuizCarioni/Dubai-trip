"use client"
import { supabaseConfigured } from "@/lib/supabase"
import { useEffect, useMemo, useState } from "react"
import { useLiveQuery } from "dexie-react-hooks"
import { FileImage, Image as ImageIcon, Sparkles, Trash2 } from "lucide-react"
import { AppHeader } from "@/components/app-header"
import { AddExpenseButton, ExpenseDrawer } from "@/components/add-expense"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { db, saveSettings } from "@/lib/db"
import { fetchReceipt } from "@/lib/sync"
import { useExpenses, useOnline, useSettings } from "@/lib/hooks"
import { expenseValue, fmt, totals } from "@/lib/money"
import { formatDay } from "@/lib/time"
import { CATEGORIES, CATEGORY_LABEL, CURRENCIES, METHOD_LABEL, PAYMENT_METHODS, type Currency, type Expense } from "@/lib/types"

function Bar({ label, value, max, c }: { label: string; value: number; max: number; c: Currency }) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm">
        <span>{label}</span>
        <span className="font-medium tabular-nums">{fmt(value, c)}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-primary" style={{ width: `${max ? (value / max) * 100 : 0}%` }} />
      </div>
    </div>
  )
}

function ReceiptDialog({ id, onClose }: { id?: string; onClose: () => void }) {
  const [url, setUrl] = useState<string>()
  useEffect(() => {
    if (!id) return
    let u: string | undefined
    db.blobs.get(id).then(async (b) => {
      const blob = b?.blob ?? (await fetchReceipt(id))
      if (blob) setUrl((u = URL.createObjectURL(blob)))
    })
    return () => {
      if (u) URL.revokeObjectURL(u)
      setUrl(undefined)
    }
  }, [id])
  return (
    <Dialog open={!!id} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-auto p-2">
        <DialogTitle className="sr-only">Recibo</DialogTitle>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {url ? <img src={url} alt="Recibo" className="w-full rounded-md" /> : <p className="p-6 text-center text-sm text-muted-foreground">A foto não está neste celular.</p>}
      </DialogContent>
    </Dialog>
  )
}

export default function MoneyPage() {
  const s = useSettings()
  const c = s.displayCurrency
  const online = useOnline()
  const expenses = useExpenses()
  const drafts = useLiveQuery(() => db.drafts.orderBy("createdAt").toArray(), []) ?? []
  const [editing, setEditing] = useState<Expense>()
  const [draftId, setDraftId] = useState<string>()
  const [receipt, setReceipt] = useState<string>()
  const [fDay, setFDay] = useState("all")
  const [fCat, setFCat] = useState("all")
  const [fMethod, setFMethod] = useState("all")

  const t = useMemo(() => totals(expenses, c, s), [expenses, c, s])
  const days = useMemo(() => [...new Set(expenses.map((e) => e.at.slice(0, 10)))].sort().reverse(), [expenses])
  const filtered = expenses.filter(
    (e) => (fDay === "all" || e.at.startsWith(fDay)) && (fCat === "all" || e.category === fCat) && (fMethod === "all" || e.method === fMethod),
  )
  const grouped = filtered.reduce<Record<string, Expense[]>>((acc, e) => {
    // Prepaid bookings live in their own group, so they never inflate a trip day's sum.
    ;(acc[e.phase === "before" ? "before" : e.at.slice(0, 10)] ??= []).push(e)
    return acc
  }, {})
  const groups = Object.entries(grouped).sort(([a], [b]) => (a === "before" ? 1 : b === "before" ? -1 : b.localeCompare(a)))
  const catMax = Math.max(0, ...Object.values(t.byCategory).map((v) => v ?? 0))
  const dayMax = Math.max(0, ...Object.values(t.byDay))

  return (
    <>
      <AppHeader title="Gastos">
        <AddExpenseButton />
      </AppHeader>
      <main className="mx-auto max-w-lg space-y-4 px-4 py-4">
        <ToggleGroup type="single" value={c} onValueChange={(v) => v && saveSettings({ displayCurrency: v as Currency })} variant="outline" className="w-full">
          {CURRENCIES.map((x) => <ToggleGroupItem key={x} value={x}>{x}</ToggleGroupItem>)}
        </ToggleGroup>

        <Card className="gap-2">
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm text-muted-foreground">Total da viagem</p>
              <p className="text-4xl font-bold tracking-tight tabular-nums">{fmt(t.total, c)}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-lg bg-muted p-2">
                <p className="text-muted-foreground">Antes da viagem</p>
                <p className="font-semibold tabular-nums">{fmt(t.byPhase.before, c)}</p>
              </div>
              <div className="rounded-lg bg-muted p-2">
                <p className="text-muted-foreground">Durante a viagem</p>
                <p className="font-semibold tabular-nums">{fmt(t.byPhase.during, c)}</p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              1 USD = {String(s.usdAed).replace(".", ",")} AED = {String(s.usdBrl).replace(".", ",")} BRL · usa o valor cobrado no cartão quando houver
            </p>
          </CardContent>
        </Card>

        {drafts.length > 0 && (
          <Card className="gap-2 border-dashed">
            <CardHeader><CardTitle className="text-base">Fotos esperando leitura ({drafts.length})</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {drafts.map((d) => (
                <div key={d.id} className="flex items-center gap-2">
                  <FileImage className="size-4 text-muted-foreground" />
                  <span className="flex-1 text-sm">{new Date(d.createdAt).toLocaleString("pt-BR", { timeZone: "Asia/Dubai", dateStyle: "short", timeStyle: "short" })}{d.text && ` · ${d.text}`}</span>
                  <Button size="sm" disabled={!online} onClick={() => setDraftId(d.id)}><Sparkles className="size-3.5" /> Ler</Button>
                  <Button size="icon" variant="ghost" aria-label="Descartar rascunho" onClick={async () => { await db.drafts.delete(d.id); await db.blobs.delete(d.id) }}>
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {t.count > 0 && (
          <Card className="gap-3">
            <CardHeader><CardTitle className="text-base">Por categoria</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {CATEGORIES.filter((k) => t.byCategory[k]).sort((a, b) => (t.byCategory[b] ?? 0) - (t.byCategory[a] ?? 0)).map((k) => (
                <Bar key={k} label={CATEGORY_LABEL[k]} value={t.byCategory[k] ?? 0} max={catMax} c={c} />
              ))}
            </CardContent>
          </Card>
        )}

        {Object.keys(t.byDay).length > 0 && (
          <Card className="gap-3">
            <CardHeader><CardTitle className="text-base">Por dia (durante a viagem)</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {Object.keys(t.byDay).sort().map((d) => <Bar key={d} label={formatDay(d)} value={t.byDay[d]} max={dayMax} c={c} />)}
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-3 gap-2">
          <Select value={fDay} onValueChange={setFDay}>
            <SelectTrigger size="sm" className="w-full"><SelectValue placeholder="Dia" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Dias</SelectItem>
              {days.map((d) => <SelectItem key={d} value={d}>{formatDay(d)}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={fCat} onValueChange={setFCat}>
            <SelectTrigger size="sm" className="w-full"><SelectValue placeholder="Categoria" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Categorias</SelectItem>
              {CATEGORIES.map((k) => <SelectItem key={k} value={k}>{CATEGORY_LABEL[k]}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={fMethod} onValueChange={setFMethod}>
            <SelectTrigger size="sm" className="w-full"><SelectValue placeholder="Pago com" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Pagamento</SelectItem>
              {PAYMENT_METHODS.map((m) => <SelectItem key={m} value={m}>{METHOD_LABEL[m]}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-4">
          {groups.map(([day, list]) => (
            <section key={day} className="space-y-1">
              <h3 className="flex justify-between text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                <span>{day === "before" ? "Antes da viagem (pré-pagos)" : formatDay(day)}</span>
                <span className="tabular-nums">{fmt(list.reduce((sum, e) => sum + expenseValue(e, c, s), 0), c)}</span>
              </h3>
              <Card className="gap-0 py-0">
                {list.map((e, i) => (
                  <button key={e.id} onClick={() => setEditing(e)} className={`flex w-full items-center gap-3 px-4 py-3 text-left ${i ? "border-t" : ""}`}>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{e.note || CATEGORY_LABEL[e.category]}</p>
                      <p className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                        <span>{e.at.slice(11, 16)}</span>·<span>{CATEGORY_LABEL[e.category]}</span>·<span>{METHOD_LABEL[e.method]}</span>
                        {e.phase === "before" && <Badge variant="outline" className="h-4 px-1 text-[10px]">pré-pago</Badge>}
                        {e.dirty === 1 && supabaseConfigured && <Badge variant="secondary" className="h-4 px-1 text-[10px]">não sincronizado</Badge>}
                      </p>
                    </div>
                    {e.hasReceipt && (
                      <span role="button" aria-label="Ver recibo" onClick={(ev) => { ev.stopPropagation(); setReceipt(e.id) }} className="p-1 text-muted-foreground">
                        <ImageIcon className="size-4" />
                      </span>
                    )}
                    <div className="text-right">
                      <p className="font-semibold tabular-nums">{fmt(e.amount, e.currency)}</p>
                      {e.chargedAmount != null && e.chargedCurrency ? (
                        <p className="text-xs text-muted-foreground tabular-nums">cobrado {fmt(e.chargedAmount, e.chargedCurrency)}</p>
                      ) : e.currency !== c ? (
                        <p className="text-xs text-muted-foreground tabular-nums">≈ {fmt(expenseValue(e, c, s), c)}</p>
                      ) : null}
                    </div>
                  </button>
                ))}
              </Card>
            </section>
          ))}
          {!filtered.length && <p className="py-8 text-center text-sm text-muted-foreground">Nenhum gasto ainda. Toque em + para adicionar.</p>}
        </div>
      </main>
      <ExpenseDrawer open={!!editing} onOpenChange={(o) => !o && setEditing(undefined)} editing={editing} />
      <ExpenseDrawer open={!!draftId} onOpenChange={(o) => !o && setDraftId(undefined)} draftId={draftId} />
      <ReceiptDialog id={receipt} onClose={() => setReceipt(undefined)} />
    </>
  )
}
