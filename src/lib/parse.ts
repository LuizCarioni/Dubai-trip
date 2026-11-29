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

/** Whole-word, accent-aware, case-insensitive matcher (JS \\b ignores accented letters). */
function words(list: string) {
  return new RegExp(`(?<![\\p{L}\\d])(${list})(?![\\p{L}\\d])`, "iu")
}

const METHOD_WORDS: [RegExp, PaymentMethod][] = [
  [words("cash|dinheiro|espécie|especie|em mãos"), "AED cash"],
  [words("arq"), "Arq card"],
  [words("credit|crédito|credito|nubank|itaú|itau|inter|xp|c6|brazilian card|br card|cartão br|cartao br"), "BR credit card"],
  [words("card|cartão|cartao"), "Arq card"],
]

// Order matters: first match wins. English and Portuguese keywords.
const CATEGORY_WORDS: [RegExp, Category][] = [
  [words("carrefour|lulu|spinneys|waitrose|grocery|groceries|supermarket|mercado|supermercado|choithrams|union coop|kibsons"), "Groceries"],
  [words("taxi|táxi|uber|careem|metro|metrô|nol|bus|ônibus|onibus|tram|bonde|abra|fuel|petrol|gasolina|combustível|parking|estacionamento|salik|car|carro|rental|aluguel|toll|pedágio|train|trem"), "Transportation"],
  [words("ticket|tickets|ingresso|ingressos|entry|entrada|museum|museu|burj|frame|louvre|safari|garden|global village|aquarium|aquário|tour|passeio|view|show|desert|deserto"), "Activities"],
  [words("gift|gifts|presente|presentes|souvenir|souvenirs|lembrança|lembrancinha|shopping|compras|mall|shopping center|outlet|clothes|roupa|roupas|perfume|perfumes|dates|tâmaras|gold|ouro|souk"), "Gifts/Shopping"],
  [words("hotel|stay|hospedagem|lodging|tourism dirham|resort|diária"), "Lodging"],
  [words("dinner|lunch|breakfast|coffee|cafe|café|restaurant|restaurante|food|comida|eat|meal|refeição|drink|drinks|bebida|kebab|shawarma|karak|tea|chá|ice cream|sorvete|jantar|almoço|almoco|lanche|tip|gorjeta|água|agua"), "Food"],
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
  const note = text.replace(/\s+/g, " ").replace(/^\s*(on|for|at|no|na|em|de|com)\s+/i, "").replace(/\s+(no|na|em|com|de)$/i, "").trim()

  return { amount, currency, category, method: method ?? fallback.method, note }
}
