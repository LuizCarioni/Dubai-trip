import { describe, expect, it } from "vitest"
import { AED_PEG, fetchLiveRates } from "@/lib/rates"
import { expenseValue } from "@/lib/money"

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } })

describe("live rates", () => {
  it("uses AwesomeAPI intraday USD-BRL with the AED peg", async () => {
    const r = await fetchLiveRates(async () => json({ USDBRL: { bid: "5.4321", timestamp: "1764000000" } }))
    expect(r).toMatchObject({ usdBrl: 5.4321, usdAed: AED_PEG, source: "AwesomeAPI" })
  })
  it("falls back to ExchangeRate-API, then Frankfurter", async () => {
    const er = await fetchLiveRates(async (u) => (u.includes("awesomeapi") ? json({}, 500) : json({ result: "success", rates: { BRL: 5.5, AED: 3.6725 }, time_last_update_unix: 1764000000 })))
    expect(er).toMatchObject({ usdBrl: 5.5, source: "ExchangeRate-API" })
    const ff = await fetchLiveRates(async (u) => (u.includes("frankfurter") ? json({ date: "2026-11-27", rates: { BRL: 5.6 } }) : json({}, 503)))
    expect(ff).toMatchObject({ usdBrl: 5.6, usdAed: AED_PEG })
  })
  it("rejects absurd values and errors when every source fails", async () => {
    await expect(fetchLiveRates(async () => json({ USDBRL: { bid: "0" }, result: "error", rates: {} }))).rejects.toThrow()
  })
})

describe("frozen rates", () => {
  it("values an expense with the rates it was saved with", () => {
    const e = { amount: 100, currency: "USD" as const, rates: { usdAed: 3.6725, usdBrl: 5 } }
    expect(expenseValue(e, "BRL", { usdAed: 3.6725, usdBrl: 6 })).toBe(500)
    expect(expenseValue({ amount: 100, currency: "USD" }, "BRL", { usdAed: 3.6725, usdBrl: 6 })).toBe(600)
  })
})
