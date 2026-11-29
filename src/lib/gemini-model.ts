// Picks a current Gemini "flash" model from the account's model list, so a retired name never breaks parsing.
export interface ListedModel {
  name: string // "models/gemini-3.8-flash"
  supportedGenerationMethods?: string[]
}

const SKIP = /(lite|image|tts|audio|live|embedding|thinking|robotics|computer|native)/i

/** Newest numbered flash model that supports generateContent; stable names beat -preview/-exp ones. */
export function pickFlashModel(models: ListedModel[]): string | null {
  return rankFlashModels(models)[0] ?? null
}

/** All usable flash models, best first, with the gemini-flash-latest alias (if listed) at the end. */
export function rankFlashModels(models: ListedModel[]): string[] {
  const ranked = models
    .filter((m) => m.supportedGenerationMethods?.includes("generateContent"))
    .map((m) => {
      const id = m.name.replace(/^models\//, "")
      const match = /^gemini-(\d+(?:\.\d+)?)-flash(?:-(.+))?$/.exec(id)
      if (!match || SKIP.test(id)) return null
      const suffix = match[2] ?? ""
      const stability = suffix === "" ? 3 : suffix === "latest" ? 2 : /^\d{3}$/.test(suffix) ? 2 : 1 // preview/exp last
      return { id, version: parseFloat(match[1]), stability }
    })
    .filter((x): x is { id: string; version: number; stability: number } => !!x)
    .sort((a, b) => b.version - a.version || b.stability - a.stability)
  const ids = ranked.map((r) => r.id)
  if (models.some((m) => m.name === "models/gemini-flash-latest" && m.supportedGenerationMethods?.includes("generateContent"))) ids.push("gemini-flash-latest")
  return ids
}

let cached: { models: string[]; at: number } | null = null
const TTL = 6 * 60 * 60 * 1000

export function forgetModel() {
  cached = null
}

export async function flashModels(apiKey: string, f: typeof fetch = fetch): Promise<string[]> {
  if (cached && Date.now() - cached.at < TTL) return cached.models
  const all: ListedModel[] = []
  let page = ""
  for (let i = 0; i < 5; i++) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000${page ? `&pageToken=${page}` : ""}`
    const res = await f(url, { headers: { "x-goog-api-key": apiKey }, signal: AbortSignal.timeout(8000) })
    if (!res.ok) {
      const body = await res.text().catch(() => "")
      throw Object.assign(new Error(`models list HTTP ${res.status}: ${body.slice(0, 300)}`), { status: res.status })
    }
    const j = (await res.json()) as { models?: ListedModel[]; nextPageToken?: string }
    all.push(...(j.models ?? []))
    if (!j.nextPageToken) break
    page = j.nextPageToken
  }
  const models = rankFlashModels(all)
  console.log(`[parse] flash models available: ${models.join(", ") || "none"}`)
  if (!models.length) throw Object.assign(new Error("nenhum modelo flash disponível para esta chave"), { status: 404 })
  cached = { models, at: Date.now() }
  return models
}
