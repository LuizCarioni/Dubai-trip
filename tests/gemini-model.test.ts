import { describe, expect, it } from "vitest"
import { pickFlashModel, rankFlashModels } from "@/lib/gemini-model"

const gen = ["generateContent", "countTokens"]
describe("gemini model picker", () => {
  it("picks the newest stable flash model that can generate content", () => {
    expect(
      pickFlashModel([
        { name: "models/gemini-2.5-flash", supportedGenerationMethods: gen },
        { name: "models/gemini-3.8-flash", supportedGenerationMethods: gen },
        { name: "models/gemini-3.8-flash-preview-11-2026", supportedGenerationMethods: gen },
        { name: "models/gemini-3.8-flash-lite", supportedGenerationMethods: gen },
        { name: "models/gemini-3.9-flash-image", supportedGenerationMethods: gen },
        { name: "models/gemini-4.0-pro", supportedGenerationMethods: gen },
        { name: "models/gemini-4.0-flash", supportedGenerationMethods: ["embedContent"] },
      ]),
    ).toBe("gemini-3.8-flash")
  })
  it("uses a preview when it is the only newest, and the alias as last resort", () => {
    expect(pickFlashModel([{ name: "models/gemini-4.0-flash-preview", supportedGenerationMethods: gen }])).toBe("gemini-4.0-flash-preview")
    expect(pickFlashModel([{ name: "models/gemini-flash-latest", supportedGenerationMethods: gen }])).toBe("gemini-flash-latest")
    expect(pickFlashModel([])).toBeNull()
  })
})

describe("fallback order", () => {
  it("lists every usable flash model best first, alias last", () => {
    const g = ["generateContent"]
    expect(
      rankFlashModels([
        { name: "models/gemini-flash-latest", supportedGenerationMethods: g },
        { name: "models/gemini-2.5-flash", supportedGenerationMethods: g },
        { name: "models/gemini-3.8-flash", supportedGenerationMethods: g },
        { name: "models/gemini-3.8-flash-preview", supportedGenerationMethods: g },
      ]),
    ).toEqual(["gemini-3.8-flash", "gemini-3.8-flash-preview", "gemini-2.5-flash", "gemini-flash-latest"])
  })
})
