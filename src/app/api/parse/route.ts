import { GoogleGenAI } from "@google/genai"
import { NextResponse } from "next/server"
import { CATEGORIES, CURRENCIES, PAYMENT_METHODS } from "@/lib/types"
import { AUTH_COOKIE, isAuthed } from "@/lib/auth"
import { currentFlashModel, forgetModel } from "@/lib/gemini-model"

function cookieOf(req: Request, name: string) {
  const m = (req.headers.get("cookie") ?? "").match(new RegExp(`(?:^|;\\s*)${name}=([^;]*)`))
  return m?.[1]
}

export const runtime = "nodejs"
export const maxDuration = 30

const schema = {
  type: "object",
  properties: {
    amount: { type: "number", description: "Price of the purchase in its original currency" },
    currency: { type: "string", enum: CURRENCIES },
    merchant: { type: "string" },
    category: { type: "string", enum: [...CATEGORIES] },
    method: { type: "string", enum: [...PAYMENT_METHODS] },
    date: { type: "string", description: "YYYY-MM-DD if visible or stated" },
    time: { type: "string", description: "HH:MM 24h if visible or stated" },
    note: { type: "string", description: "Short description in Brazilian Portuguese, max 6 words" },
    chargedAmount: { type: "number", description: "Amount actually billed to the card, if different from the price (e.g. USD on an Arq screenshot)" },
    chargedCurrency: { type: "string", enum: CURRENCIES },
    isCardScreenshot: { type: "boolean", description: "True if the image is a banking/card app screenshot (e.g. Arq) rather than a paper receipt" },
  },
  required: ["note", "isCardScreenshot"],
}

const PROMPT = `You extract one expense for a couple's trip to Dubai (Jan 29 - Feb 5, 2027).
Currencies: AED (dirham, "Dhs", "د.إ"), USD, BRL ("R$"). Prices in Dubai are almost always AED.
Payment methods: "Arq card" (a USD card; its app shows the USD charged and often the AED price),
"AED cash", "BR credit card" (Brazilian card, billed in BRL).
Categories: Food = meals/drinks out; Groceries = supermarkets (Carrefour, Lulu, Spinneys); Transportation = taxi/Uber/Careem/metro/fuel/parking;
Activities = tickets/tours; Gifts/Shopping; Lodging; Other.
For a receipt use the grand total (including VAT and service). For an Arq screenshot: amount/currency = the merchant price (AED if shown),
chargedAmount/chargedCurrency = the USD actually billed, method = "Arq card", isCardScreenshot = true.
If text says "cash" or "dinheiro", method = "AED cash". Write "note" in Brazilian Portuguese. Leave fields out when unknown; never invent amounts.`

export async function POST(req: Request) {
  // Middleware already gates this route; checked again here so the Gemini quota is never exposed by a matcher mistake.
  const authed = await isAuthed(cookieOf(req, AUTH_COOKIE))
  if (authed === false || (authed === null && process.env.NODE_ENV === "production")) {
    return NextResponse.json({ error: "App bloqueado. Abra o app e digite a senha." }, { status: 401 })
  }
  const key = process.env.GEMINI_API_KEY
  if (!key) return NextResponse.json({ error: "GEMINI_API_KEY não configurada no servidor" }, { status: 503 })

  let body: { text?: string; image?: string; mimeType?: string; today?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Bad JSON" }, { status: 400 })
  }
  if (!body.text && !body.image) return NextResponse.json({ error: "Envie texto ou imagem" }, { status: 400 })
  if (body.image && body.image.length > 6_000_000) return NextResponse.json({ error: "Imagem grande demais" }, { status: 413 })

  const parts: { text?: string; inlineData?: { mimeType: string; data: string } }[] = [
    { text: `${PROMPT}\nToday in Dubai: ${body.today ?? "unknown"}.` },
  ]
  if (body.text) parts.push({ text: `User text: ${body.text}` })
  if (body.image) parts.push({ inlineData: { mimeType: body.mimeType ?? "image/jpeg", data: body.image } })

  const ai = new GoogleGenAI({ apiKey: key })
  const run = (model: string) =>
    ai.models.generateContent({
      model,
      contents: [{ role: "user", parts }],
      config: { responseMimeType: "application/json", responseJsonSchema: schema, temperature: 0 },
    })

  // GEMINI_MODEL (optional) is tried first; if it's missing or retired, use the newest flash model the key can see.
  const pinned = process.env.GEMINI_MODEL?.trim()
  let lastError: unknown
  for (let attempt = 0; attempt < 3; attempt++) {
    let model = ""
    try {
      model = attempt === 0 && pinned ? pinned : await currentFlashModel(key)
      const res = await run(model)
      return NextResponse.json(JSON.parse(res.text ?? "{}"), { headers: { "x-gemini-model": model } })
    } catch (e) {
      lastError = e
      console.error(`[parse] model=${model || "?"} attempt=${attempt}`, e)
      if (!isModelGone(e)) break
      if (model && model !== pinned) forgetModel() // re-list on the next try
      else if (!pinned) break
    }
  }
  return NextResponse.json({ error: friendlyError(lastError) }, { status: 502 })
}

function status(e: unknown): number | undefined {
  const s = (e as { status?: number })?.status
  if (typeof s === "number") return s
  const m = /"code":\s*(\d{3})/.exec(String((e as Error)?.message ?? e))
  return m ? Number(m[1]) : undefined
}

function isModelGone(e: unknown) {
  const msg = String((e as Error)?.message ?? e)
  return status(e) === 404 || /no longer available|not found for API version|is not supported for generateContent/i.test(msg)
}

function friendlyError(e: unknown): string {
  const code = status(e)
  if (code === 429) return "Limite grátis do Gemini atingido. Tente de novo em 1 minuto ou preencha à mão."
  if (code === 401 || code === 403) return "A chave do Gemini (GEMINI_API_KEY) foi recusada. Confira na Vercel."
  if (code === 400 && /API key/i.test(String((e as Error)?.message))) return "A chave do Gemini (GEMINI_API_KEY) é inválida. Confira na Vercel."
  if (isModelGone(e)) return "O Gemini não tem um modelo disponível agora. Preencha à mão."
  if (code && code >= 500) return "O Gemini está fora do ar agora. Tente de novo em instantes."
  return "O Gemini não respondeu direito. Preencha à mão ou tente de novo."
}
