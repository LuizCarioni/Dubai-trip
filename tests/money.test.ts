import { describe, expect, it } from "vitest"
import { convert, DEFAULT_RATES, expenseValue, phaseFor, totals, toCsv } from "@/lib/money"
import type { Expense } from "@/lib/types"

const r = DEFAULT_RATES
const base: Expense = { id: "x", at: "2027-01-30T12:00", amount: 100, currency: "AED", category: "Food", method: "Arq card", note: "", phase: "during", source: "manual", updatedAt: 0 }

describe("convert", () => {
  it("AED to USD uses the peg", () => expect(convert(367.25, "AED", "USD", r)).toBeCloseTo(100))
  it("USD to BRL", () => expect(convert(10, "USD", "BRL", r)).toBeCloseTo(59))
  it("BRL to AED through USD", () => expect(convert(59, "BRL", "AED", r)).toBeCloseTo(36.725))
  it("same currency is identity", () => expect(convert(12.3, "BRL", "BRL", r)).toBe(12.3))
})

describe("expenseValue (A5)", () => {
  it("uses the charged amount when present", () => {
    const e = { ...base, chargedAmount: 27.5, chargedCurrency: "USD" as const }
    expect(expenseValue(e, "USD", r)).toBeCloseTo(27.5)
  })
  it("falls back to converting the price", () => expect(expenseValue(base, "USD", r)).toBeCloseTo(27.23, 2))
})

describe("totals", () => {
  const list: Expense[] = [
    { ...base, id: "a" },
    { ...base, id: "b", amount: 59, currency: "BRL", phase: "before", at: "2026-11-22T10:00", category: "Lodging" },
    { ...base, id: "c", deleted: 1 },
  ]
  const t = totals(list, "AED", r)
  it("skips deleted", () => expect(t.count).toBe(2))
  it("splits by phase", () => {
    expect(t.byPhase.during).toBeCloseTo(100)
    expect(t.byPhase.before).toBeCloseTo(36.725)
  })
  it("only during-trip expenses go by day", () => expect(Object.keys(t.byDay)).toEqual(["2027-01-30"]))
  it("by category", () => expect(t.byCategory.Lodging).toBeCloseTo(36.725))
})

describe("phaseFor", () => {
  it("before Jan 29 is before", () => expect(phaseFor("2027-01-28T23:00")).toBe("before"))
  it("Jan 29 is during", () => expect(phaseFor("2027-01-29T00:10")).toBe("during"))
})

describe("csv", () => {
  it("quotes notes with commas", () => {
    const csv = toCsv([{ ...base, note: "taxi, marina" }], r)
    expect(csv.split("\n")[1]).toContain('"taxi, marina"')
  })
})

import { formatAtPt } from "@/lib/time"
describe("pt-BR date field", () => {
  it("formats the Dubai wall-clock time in Portuguese", () => {
    expect(formatAtPt("2026-11-30T00:43")).toMatch(/30 de nov.* 2026.*00:43/)
    expect(formatAtPt("")).toBe("Escolha data e hora")
  })
})
