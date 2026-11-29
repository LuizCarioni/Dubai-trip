import type { Category, Currency, Expense, PaymentMethod, Phase } from "./types"

export interface Rates {
  usdAed: number
  usdBrl: number
}

export const DEFAULT_RATES: Rates = { usdAed: 3.6725, usdBrl: 5.9 }

/** Convert between AED, USD and BRL through USD. */
export function convert(amount: number, from: Currency, to: Currency, r: Rates): number {
  if (from === to) return amount
  const usd = from === "USD" ? amount : from === "AED" ? amount / r.usdAed : amount / r.usdBrl
  return to === "USD" ? usd : to === "AED" ? usd * r.usdAed : usd * r.usdBrl
}

/** Value of an expense in a currency. A charged amount (what the card really billed) wins over conversion. */
export function expenseValue(e: Pick<Expense, "amount" | "currency" | "chargedAmount" | "chargedCurrency" | "rates">, to: Currency, live: Rates) {
  const r = e.rates ?? live // frozen at save time; older expenses fall back to current rates
  if (e.chargedAmount != null && e.chargedCurrency) return convert(e.chargedAmount, e.chargedCurrency, to, r)
  return convert(e.amount, e.currency, to, r)
}

export function phaseFor(at: string): Phase {
  return at.slice(0, 10) < "2027-01-29" ? "before" : "during"
}

export interface Totals {
  total: number
  byPhase: Record<Phase, number>
  byCategory: Partial<Record<Category, number>>
  byDay: Record<string, number>
  byMethod: Partial<Record<PaymentMethod, number>>
  count: number
}

export function totals(expenses: Expense[], to: Currency, r: Rates): Totals {
  const t: Totals = { total: 0, byPhase: { before: 0, during: 0 }, byCategory: {}, byDay: {}, byMethod: {}, count: 0 }
  for (const e of expenses) {
    if (e.deleted) continue
    const v = expenseValue(e, to, r)
    t.total += v
    t.byPhase[e.phase] += v
    t.byCategory[e.category] = (t.byCategory[e.category] ?? 0) + v
    t.byMethod[e.method] = (t.byMethod[e.method] ?? 0) + v
    if (e.phase === "during") {
      const d = e.at.slice(0, 10)
      t.byDay[d] = (t.byDay[d] ?? 0) + v
    }
    t.count++
  }
  return t
}

const SYMBOL: Record<Currency, string> = { AED: "AED ", USD: "US$ ", BRL: "R$ " }

export function fmt(amount: number, c: Currency, digits?: number) {
  const d = digits ?? (Math.abs(amount) >= 1000 ? 0 : 2)
  return SYMBOL[c] + amount.toLocaleString("pt-BR", { minimumFractionDigits: d, maximumFractionDigits: d })
}

function csvCell(v: unknown) {
  const s = v == null ? "" : String(v)
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

export function toCsv(expenses: Expense[], r: Rates) {
  const head = ["date_time", "amount", "currency", "charged_amount", "charged_currency", "aed", "usd", "brl", "category", "method", "phase", "note", "source"]
  const rows = expenses
    .filter((e) => !e.deleted)
    .sort((a, b) => a.at.localeCompare(b.at))
    .map((e) => [
      e.at, e.amount, e.currency, e.chargedAmount ?? "", e.chargedCurrency ?? "",
      expenseValue(e, "AED", r).toFixed(2), expenseValue(e, "USD", r).toFixed(2), expenseValue(e, "BRL", r).toFixed(2),
      e.category, e.method, e.phase, e.note, e.source,
    ])
  return [head, ...rows].map((r) => r.map(csvCell).join(",")).join("\n")
}
