import { describe, expect, it } from "vitest"
import { parseText } from "@/lib/parse"

const fb = { currency: "AED" as const, method: "Arq card" as const }

describe("parseText", () => {
  it("A4: 45 aed taxi to marina", () => {
    const p = parseText("45 aed taxi to marina", fb)
    expect(p).toMatchObject({ amount: 45, currency: "AED", category: "Transportation", method: "Arq card", note: "taxi to marina" })
  })
  it("glued R$ with decimal comma", () => {
    expect(parseText("R$30,50 lunch", fb)).toMatchObject({ amount: 30.5, currency: "BRL", category: "Food" })
  })
  it("dollar sign", () => expect(parseText("$12 coffee", fb)).toMatchObject({ amount: 12, currency: "USD", category: "Food" }))
  it("cash implies AED", () => {
    expect(parseText("20 abra cash", { currency: "USD", method: "Arq card" })).toMatchObject({ amount: 20, currency: "AED", method: "AED cash", category: "Transportation" })
  })
  it("groceries beats food", () => expect(parseText("carrefour 230.40 dhs lunch stuff", fb)).toMatchObject({ amount: 230.4, currency: "AED", category: "Groceries" }))
  it("thousands separator", () => expect(parseText("1,250 aed perfume souk", fb)).toMatchObject({ amount: 1250, category: "Gifts/Shopping" }))
  it("falls back to last category", () => {
    expect(parseText("88 something", { ...fb, category: "Activities" })).toMatchObject({ amount: 88, currency: "AED", category: "Activities" })
  })
  it("no amount", () => expect(parseText("taxi", fb).amount).toBeUndefined())
  it("credit card word", () => expect(parseText("300 aed dinner nubank", fb).method).toBe("BR credit card"))
})

describe("parseText (Portuguese)", () => {
  it("táxi with accent", () => expect(parseText("45 aed táxi para a marina", fb)).toMatchObject({ amount: 45, currency: "AED", category: "Transportation", note: "táxi para a marina" }))
  it("metrô ends in an accent", () => expect(parseText("18 aed metrô", fb).category).toBe("Transportation"))
  it("jantar em dinheiro", () => expect(parseText("120 jantar em dinheiro", { currency: "USD", method: "Arq card" })).toMatchObject({ amount: 120, currency: "AED", method: "AED cash", category: "Food" }))
  it("presente no cartão br", () => expect(parseText("R$ 200 presente cartão br", fb)).toMatchObject({ amount: 200, currency: "BRL", method: "BR credit card", category: "Gifts/Shopping" }))
  it("cartão alone is Arq", () => expect(parseText("30 aed sorvete cartão", fb).method).toBe("Arq card"))
})
