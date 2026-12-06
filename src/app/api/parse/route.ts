import { GoogleGenAI } from "@google/genai"
import { NextResponse } from "next/server"
import { CATEGORIES, CURRENCIES, PAYMENT_METHODS } from "@/lib/types"
import { AUTH_COOKIE, isAuthed } from "@/lib/auth"
import { flashModels, forgetModel } from "@/lib/gemini-model"

function cookieOf(req: Request, name: string) {
  const m = (req.headers.get("cookie") ?? "").match(new RegExp(`(?:^|;\\s*)${name}=([^;]*)`))
  return m?.[1]
}

export const runtime = "nodejs"
export const maxDuration = 60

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
  if (body.image && body.image.length > 4_200_000) return NextResponse.json({ error: "A foto é grande demais. Tente de novo (o app agora comprime antes de enviar)." }, { status: 413 })
  const mime = body.mimeType && /^image\/(jpeg|png|webp|heic|heif)$/.test(body.mimeType) ? body.mimeType : "image/jpeg"

  const parts: { text?: string; inlineData?: { mimeType: string; data: string } }[] = [
    { text: `${PROMPT}\nToday in Dubai: ${body.today ?? "unknown"}.` },
  ]
  if (body.text) parts.push({ text: `User text: ${body.text}` })
  if (body.image) parts.push({ inlineData: { mimeType: mime, data: body.image } })

  const ai = new GoogleGenAI({ apiKey: key })
  // Per-call timeout so a hung model leaves time to try the next one inside the 60 s function limit.
  const run = (model: string) =>
    ai.models.generateContent({
      model,
      contents: [{ role: "user", parts }],
      config: { responseMimeType: "application/json", responseJsonSchema: schema, temperature: 0, abortSignal: AbortSignal.timeout(20_000) },
    })

  // GEMINI_MODEL (optional) is tried first, then the flash models the key can see, newest first.
  // A busy (5xx/429) or retired (404) model moves on to the next one, so one overloaded model doesn't block the photo.
  const pinned = process.env.GEMINI_MODEL?.trim()
  let candidates: string[] = pinned ? [pinned] : []
  try {
    candidates = [...candidates, ...(await flashModels(key)).filter((m) => m !== pinned)]
  } catch (e) {
    console.error("[parse] model list failed", e)
    if (!candidates.length) return NextResponse.json({ error: friendlyError(e, "lista de modelos") }, { status: 502 })
  }

  let lastError: unknown
  let lastModel = ""
  const started = Date.now()
  for (const model of candidates.slice(0, 4)) {
    if (Date.now() - started > 35_000) break // stay inside the function time limit
    lastModel = model
    try {
      const res = await run(model)
      return NextResponse.json(JSON.parse(res.text ?? "{}"), { headers: { "x-gemini-model": model } })
    } catch (e) {
      lastError = e
      const code = status(e)
      console.error(`[parse] model=${model} status=${code ?? "?"} error=${String((e as Error)?.message ?? e).slice(0, 800)}`)
      if (isModelGone(e)) forgetModel()
      if (!(isModelGone(e) || isTimeout(e) || code === 429 || (code !== undefined && code >= 500))) break
    }
  }
  return NextResponse.json({ error: friendlyError(lastError, lastModel) }, { status: 502 })
}

function status(e: unknown): number | undefined {
  const s = (e as { status?: number })?.status
  if (typeof s === "number") return s
  const m = /"code":\s*(\d{3})/.exec(String((e as Error)?.message ?? e))
  return m ? Number(m[1]) : undefined
}

function isTimeout(e: unknown) {
  const n = (e as Error)?.name
  return n === "AbortError" || n === "TimeoutError" || /aborted|timed? ?out/i.test(String((e as Error)?.message ?? e))
}

function isModelGone(e: unknown) {
  const msg = String((e as Error)?.message ?? e)
  return status(e) === 404 || /no longer available|not found for API version|is not supported for generateContent/i.test(msg)
}

function friendlyError(e: unknown, model: string): string {
  const code = status(e)
  const msg = String((e as Error)?.message ?? e)
  const tag = ` (Gemini ${code ?? "erro"}${model ? `, ${model}` : ""})`
  if (isTimeout(e)) return `O Gemini demorou demais para responder. Tente de novo.${tag}`
  if (code === 429) return `Limite grátis do Gemini atingido. Tente de novo em 1 minuto ou preencha à mão.${tag}`
  if (code === 401 || code === 403 || /API key/i.test(msg)) return `A chave do Gemini (GEMINI_API_KEY) foi recusada. Confira na Vercel.${tag}`
  if (isModelGone(e)) return `Nenhum modelo do Gemini disponível para esta chave agora. Preencha à mão.${tag}`
  if (code && code >= 500) return `O Gemini está sobrecarregado agora. Tente de novo em instantes.${tag}`
  if (/JSON/.test(msg)) return `O Gemini respondeu num formato inesperado. Tente de novo.${tag}`
  return `O Gemini não respondeu direito. Preencha à mão ou tente de novo.${tag}`
}
