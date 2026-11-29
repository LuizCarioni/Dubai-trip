"use client"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { CATEGORIES, CATEGORY_LABEL, CURRENCIES, METHOD_LABEL, PAYMENT_METHODS, type Category, type Currency, type Expense, type PaymentMethod } from "@/lib/types"
import { convert, fmt } from "@/lib/money"
import { useSettings } from "@/lib/hooks"
import { formatAtPt } from "@/lib/time"

export interface FormValue {
  amount: string
  currency: Currency
  category: Category
  method: PaymentMethod
  at: string
  note: string
  chargedAmount: string
  chargedCurrency: Currency
}

export function toFormValue(e: Partial<Expense> & { at: string }, defaults: { currency: Currency; method: PaymentMethod; category?: Category }): FormValue {
  return {
    amount: e.amount != null ? String(e.amount) : "",
    currency: e.currency ?? defaults.currency,
    category: e.category ?? defaults.category ?? "Other",
    method: e.method ?? defaults.method,
    at: e.at,
    note: e.note ?? "",
    chargedAmount: e.chargedAmount != null ? String(e.chargedAmount) : "",
    chargedCurrency: e.chargedCurrency ?? "USD",
  }
}

export function ExpenseForm({
  value,
  onChange,
  onSubmit,
  submitLabel = "Salvar",
  extra,
}: {
  value: FormValue
  onChange: (v: FormValue) => void
  onSubmit: () => void
  submitLabel?: string
  extra?: React.ReactNode
}) {
  const s = useSettings()
  const [showCharged, setShowCharged] = useState(!!value.chargedAmount)
  const set = <K extends keyof FormValue>(k: K, v: FormValue[K]) => onChange({ ...value, [k]: v })
  const amt = Number(value.amount.replace(",", "."))
  const valid = Number.isFinite(amt) && amt > 0

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault()
        if (valid) onSubmit()
      }}
    >
      <div className="grid grid-cols-[1fr_7rem] gap-2">
        <div className="space-y-1">
          <Label htmlFor="amount">Valor</Label>
          <Input id="amount" inputMode="decimal" value={value.amount} onChange={(e) => set("amount", e.target.value)} placeholder="0,00" className="text-lg" />
        </div>
        <div className="space-y-1">
          <Label>Moeda</Label>
          <Select value={value.currency} onValueChange={(v) => set("currency", v as Currency)}>
            <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
            <SelectContent>{CURRENCIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </div>
      {valid && value.currency !== s.displayCurrency && (
        <p className="-mt-1 text-xs text-muted-foreground">≈ {fmt(convert(amt, value.currency, s.displayCurrency, s), s.displayCurrency)}</p>
      )}

      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <Label>Categoria</Label>
          <Select value={value.category} onValueChange={(v) => set("category", v as Category)}>
            <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
            <SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{CATEGORY_LABEL[c]}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label>Pago com</Label>
          <Select value={value.method} onValueChange={(v) => set("method", v as PaymentMethod)}>
            <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
            <SelectContent>{PAYMENT_METHODS.map((m) => <SelectItem key={m} value={m}>{METHOD_LABEL[m]}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-1">
        <Label htmlFor="note">Descrição</Label>
        <Input id="note" value={value.note} onChange={(e) => set("note", e.target.value)} placeholder="táxi para a Marina" />
      </div>

      <div className="space-y-1">
        <Label htmlFor="at">Quando (horário de Dubai)</Label>
        {/* iOS renders the native picker in the phone's language; show our pt-BR text and keep the native picker on top, invisible. */}
        <div className="relative">
          <div aria-hidden className="flex h-9 items-center rounded-md border border-input bg-transparent px-3 text-base shadow-xs md:text-sm dark:bg-input/30">
            {formatAtPt(value.at)}
          </div>
          <Input id="at" type="datetime-local" value={value.at} onChange={(e) => set("at", e.target.value)} className="absolute inset-0 h-full w-full opacity-0" />
        </div>
      </div>

      {showCharged ? (
        <div className="grid grid-cols-[1fr_7rem] gap-2 rounded-lg border border-dashed p-2">
          <div className="space-y-1">
            <Label htmlFor="charged">Valor cobrado no cartão</Label>
            <Input id="charged" inputMode="decimal" value={value.chargedAmount} onChange={(e) => set("chargedAmount", e.target.value)} placeholder="ex.: 27,50" />
          </div>
          <div className="space-y-1">
            <Label>Moeda</Label>
            <Select value={value.chargedCurrency} onValueChange={(v) => set("chargedCurrency", v as Currency)}>
              <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>{CURRENCIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => setShowCharged(true)} className="text-sm text-primary underline-offset-2 hover:underline">
          + O cartão cobrou outro valor
        </button>
      )}

      {extra}
      <Button type="submit" className="w-full" size="lg" disabled={!valid}>{submitLabel}</Button>
    </form>
  )
}

export function fromFormValue(v: FormValue) {
  const charged = Number(v.chargedAmount.replace(",", "."))
  return {
    amount: Number(v.amount.replace(",", ".")),
    currency: v.currency,
    category: v.category,
    method: v.method,
    at: v.at,
    note: v.note.trim(),
    chargedAmount: v.chargedAmount && Number.isFinite(charged) && charged > 0 ? charged : undefined,
    chargedCurrency: v.chargedAmount && Number.isFinite(charged) && charged > 0 ? v.chargedCurrency : undefined,
  }
}
