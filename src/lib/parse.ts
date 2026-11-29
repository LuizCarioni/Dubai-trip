import type { Category, Currency, PaymentMethod } from "./types"

export interface ParsedExpense {
  amount?: number
  currency?: Currency
  category?: Category
  method?: PaymentMethod
  note: string
  merchant?: string
  date?: string // YYYY-MM-DD
  time?: string // HH:MM
  chargedAmount?: number
  chargedCurrency?: Currency
  isCardScreenshot?: boolean
}

const CURRENCY_WORDS: [RegExp, Currency][] = [
  [/^(aed|dhs?|dirhams?|dirham|د\.إ|درهم)$/i, "AED"],
  [/^(usd|us\$|\$|dollars?|dolares|dólares)$/i, "USD"],
  [/^(brl|r\$|reais|real)$/i, "BRL"],
]

const METHOD_WORDS: [RegExp, PaymentMethod][] = [
  [/\b(cash|dinheiro|especie|espécie)\b/i, "AED cash"],
  [/\b(arq)\b/i, "Arq card"],
  [/\b(credit|credito|crédito|nubank|itau|itaú|inter|xp|c6|brazilian card|br card)\b/i, "BR credit card"],
  [/\b(card|cartao|cartão)\b/i, "Arq card"],
]

// Order matters: first match wins.
const CATEGORY_WORDS: [RegExp, Category][] = [
  [/\b(carrefour|lulu|spinneys|waitrose|grocer(y|ies)|supermarket|mercado|choithrams|union coop|kibsons)\b/i, "Groceries"],
  [/\b(taxi|uber|careem|metro|nol|bus|tram|abra|fuel|petrol|gas|parking|salik|car|rental|toll|train)\b/i, "Transportation"],
  [/\b(ticket|tickets|entry|museum|burj|frame|louvre|safari|garden|global village|aquarium|tour|view|show|desert)\b/i, "Activities"],
  [/\b(gift|gifts|souvenir|souvenirs|shopping|mall|outlet|clothes|perfume|dates|gold|souk|presente|lembrancinha)\b/i, "Gifts/Shopping"],
  [/\b(hotel|stay|lodging|tourism dirham|resort)\b/i, "Lodging"],
  [/\b(dinner|lunch|breakfast|coffee|cafe|café|restaurant|food|eat|meal|drink|drinks|kebab|shawarma|karak|tea|ice cream|jantar|almoço|almoco|lanche|tip)\b/i, "Food"],
]

function toNumber(s: string) {
  // "1,234.50" -> 1234.5 ; "45,50" -> 45.5 (Brazilian decimal comma)
  if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) return Number(s.replace(/,/g, ""))
  if (/^\d+,\d{1,2}$/.test(s)) return Number(s.replace(",", "."))
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) return Number(s.replace(/\./g, "").replace(",", "."))
  return Number(s)
}

/**
 * Offline parser for short sentences like "45 aed taxi to marina" or "R$ 30,50 lunch card".
 * Returns what it could find; the preview step lets the user fix the rest.
 */
export function parseText(input: string, fallback: { currency: Currency; method: PaymentMethod; category?: Category }): ParsedExpense {
  let text = ` ${input.trim()} `
  let amount: number | undefined
  let currency: Currency | undefined

  // Currency symbols glued to numbers: "R$30", "$12", "30aed", "AED45"
  const glued = text.match(/(r\$|us\$|\$|aed|usd|brl|dhs?)\s?(\d[\d.,]*)|(\d[\d.,]*)\s?(aed|usd|brl|dhs?|dirhams?|reais|dollars?|r\$|\$)(?![a-z])/i)
  if (glued) {
    const sym = (glued[1] ?? glued[4])!
    const num = (glued[2] ?? glued[3])!
    amount = toNumber(num.replace(/[.,]$/, ""))
    currency = CURRENCY_WORDS.find(([re]) => re.test(sym))?.[1]
    text = text.replace(glued[0], " ")
  } else {
    const num = text.match(/(\d[\d.,]*)/)
    if (num) {
      amount = toNumber(num[1].replace(/[.,]$/, ""))
      text = text.replace(num[0], " ")
    }
    for (const word of text.split(/\s+/)) {
      const c = CURRENCY_WORDS.find(([re]) => re.test(word))?.[1]
      if (c) {
        currency = c
        text = text.replace(new RegExp(`\\s${word.replace(/[$.]/g, "\\$&")}\\s`, "i"), " ")
        break
      }
    }
  }
  if (amount != null && !Number.isFinite(amount)) amount = undefined

  let method: PaymentMethod | undefined
  for (const [re, m] of METHOD_WORDS) {
    if (re.test(text)) {
      method = m
      text = text.replace(re, " ")
      break
    }
  }

  const category = CATEGORY_WORDS.find(([re]) => re.test(input))?.[1] ?? fallback.category ?? "Other"
  if (!currency) currency = method === "AED cash" ? "AED" : fallback.currency
  const note = text.replace(/\s+/g, " ").replace(/^\s*(on|for|at|no|na|em|de)\s+/i, "").trim()

  return { amount, currency, category, method: method ?? fallback.method, note }
}
