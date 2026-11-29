"use client"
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
import { CATEGORIES, CURRENCIES, PAYMENT_METHODS, type Currency, type Expense } from "@/lib/types"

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
        <DialogTitle className="sr-only">Receipt</DialogTitle>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {url ? <img src={url} alt="Receipt" className="w-full rounded-md" /> : <p className="p-6 text-center text-sm text-muted-foreground">Photo not on this phone.</p>}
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
    ;(acc[e.at.slice(0, 10)] ??= []).push(e)
    return acc
  }, {})
  const catMax = Math.max(0, ...Object.values(t.byCategory).map((v) => v ?? 0))
  const dayMax = Math.max(0, ...Object.values(t.byDay))

  return (
    <>
      <AppHeader title="Money">
        <AddExpenseButton />
      </AppHeader>
      <main className="mx-auto max-w-lg space-y-4 px-4 py-4">
        <ToggleGroup type="single" value={c} onValueChange={(v) => v && saveSettings({ displayCurrency: v as Currency })} variant="outline" className="w-full">
          {CURRENCIES.map((x) => <ToggleGroupItem key={x} value={x}>{x}</ToggleGroupItem>)}
        </ToggleGroup>

        <Card className="gap-2">
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm text-muted-foreground">Trip total</p>
              <p className="text-4xl font-bold tracking-tight tabular-nums">{fmt(t.total, c)}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-lg bg-muted p-2">
                <p className="text-muted-foreground">Before trip</p>
                <p className="font-semibold tabular-nums">{fmt(t.byPhase.before, c)}</p>
              </div>
              <div className="rounded-lg bg-muted p-2">
                <p className="text-muted-foreground">During trip</p>
                <p className="font-semibold tabular-nums">{fmt(t.byPhase.during, c)}</p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              1 USD = {s.usdAed} AED = {s.usdBrl} BRL · card-charged amounts used when known
            </p>
          </CardContent>
        </Card>

        {drafts.length > 0 && (
          <Card className="gap-2 border-dashed">
            <CardHeader><CardTitle className="text-base">Photos waiting to be read ({drafts.length})</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {drafts.map((d) => (
                <div key={d.id} className="flex items-center gap-2">
                  <FileImage className="size-4 text-muted-foreground" />
                  <span className="flex-1 text-sm">{new Date(d.createdAt).toLocaleString("en-GB", { timeZone: "Asia/Dubai", dateStyle: "short", timeStyle: "short" })}{d.text && ` · ${d.text}`}</span>
                  <Button size="sm" disabled={!online} onClick={() => setDraftId(d.id)}><Sparkles className="size-3.5" /> Read</Button>
                  <Button size="icon" variant="ghost" aria-label="Discard draft" onClick={async () => { await db.drafts.delete(d.id); await db.blobs.delete(d.id) }}>
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {t.count > 0 && (
          <Card className="gap-3">
            <CardHeader><CardTitle className="text-base">By category</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {CATEGORIES.filter((k) => t.byCategory[k]).sort((a, b) => (t.byCategory[b] ?? 0) - (t.byCategory[a] ?? 0)).map((k) => (
                <Bar key={k} label={k} value={t.byCategory[k] ?? 0} max={catMax} c={c} />
              ))}
            </CardContent>
          </Card>
        )}

        {Object.keys(t.byDay).length > 0 && (
          <Card className="gap-3">
            <CardHeader><CardTitle className="text-base">By day (during trip)</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {Object.keys(t.byDay).sort().map((d) => <Bar key={d} label={formatDay(d)} value={t.byDay[d]} max={dayMax} c={c} />)}
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-3 gap-2">
          <Select value={fDay} onValueChange={setFDay}>
            <SelectTrigger size="sm" className="w-full"><SelectValue placeholder="Day" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All days</SelectItem>
              {days.map((d) => <SelectItem key={d} value={d}>{formatDay(d)}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={fCat} onValueChange={setFCat}>
            <SelectTrigger size="sm" className="w-full"><SelectValue placeholder="Category" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {CATEGORIES.map((k) => <SelectItem key={k} value={k}>{k}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={fMethod} onValueChange={setFMethod}>
            <SelectTrigger size="sm" className="w-full"><SelectValue placeholder="Paid with" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All methods</SelectItem>
              {PAYMENT_METHODS.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-4">
          {Object.entries(grouped).map(([day, list]) => (
            <section key={day} className="space-y-1">
              <h3 className="flex justify-between text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                <span>{formatDay(day)}</span>
                <span className="tabular-nums">{fmt(list.reduce((sum, e) => sum + expenseValue(e, c, s), 0), c)}</span>
              </h3>
              <Card className="gap-0 py-0">
                {list.map((e, i) => (
                  <button key={e.id} onClick={() => setEditing(e)} className={`flex w-full items-center gap-3 px-4 py-3 text-left ${i ? "border-t" : ""}`}>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{e.note || e.category}</p>
                      <p className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                        <span>{e.at.slice(11, 16)}</span>·<span>{e.category}</span>·<span>{e.method}</span>
                        {e.phase === "before" && <Badge variant="outline" className="h-4 px-1 text-[10px]">prepaid</Badge>}
                        {e.dirty === 1 && process.env.NEXT_PUBLIC_SUPABASE_URL && <Badge variant="secondary" className="h-4 px-1 text-[10px]">not synced</Badge>}
                      </p>
                    </div>
                    {e.hasReceipt && (
                      <span role="button" aria-label="View receipt" onClick={(ev) => { ev.stopPropagation(); setReceipt(e.id) }} className="p-1 text-muted-foreground">
                        <ImageIcon className="size-4" />
                      </span>
                    )}
                    <div className="text-right">
                      <p className="font-semibold tabular-nums">{fmt(e.amount, e.currency)}</p>
                      {e.chargedAmount != null && e.chargedCurrency ? (
                        <p className="text-xs text-muted-foreground tabular-nums">charged {fmt(e.chargedAmount, e.chargedCurrency)}</p>
                      ) : e.currency !== c ? (
                        <p className="text-xs text-muted-foreground tabular-nums">≈ {fmt(expenseValue(e, c, s), c)}</p>
                      ) : null}
                    </div>
                  </button>
                ))}
              </Card>
            </section>
          ))}
          {!filtered.length && <p className="py-8 text-center text-sm text-muted-foreground">No expenses yet. Tap + to add one.</p>}
        </div>
      </main>
      <ExpenseDrawer open={!!editing} onOpenChange={(o) => !o && setEditing(undefined)} editing={editing} />
      <ExpenseDrawer open={!!draftId} onOpenChange={(o) => !o && setDraftId(undefined)} draftId={draftId} />
      <ReceiptDialog id={receipt} onClose={() => setReceipt(undefined)} />
    </>
  )
}
