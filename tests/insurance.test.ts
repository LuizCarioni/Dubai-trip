import { describe, expect, it } from "vitest"
import { POLICIES } from "@/data/insurance"
import { parsePolicyRecord, policyPath, stalePolicyPaths } from "@/lib/insurance"
import { findCertificate } from "@/lib/pdf"

describe("insurance", () => {
  it("reads the certificate number from the PDF text", () => {
    expect(findCertificate("DADOS DO SEGURO  1234567   1234567890   01/01/2027 N° DA APÓLICE:   IDENTIFICADOR:")).toBe("1234567890")
    expect(findCertificate("outro PDF qualquer")).toBeUndefined()
  })
  it("treats empty or broken records as no policy", () => {
    expect(parsePolicyRecord(undefined)).toBeNull()
    expect(parsePolicyRecord("")).toBeNull()
    expect(parsePolicyRecord("{")).toBeNull()
    expect(parsePolicyRecord('{"version":5}')).toEqual({ version: 5 })
  })
  it("only cleans this person's older files", () => {
    const names = ["policy-luiz-1.pdf", "policy-luiz-5.pdf", "policy-luiz-9.pdf", "policy-marieli-1.pdf", "abc.jpg"]
    expect(stalePolicyPaths(names, "luiz", 5)).toEqual([policyPath("luiz", 1)])
  })
  it("keeps personal numbers out of the public repo data", () => {
    const text = JSON.stringify(POLICIES.map((p) => ({ ...p, phone: undefined })))
    expect(text).not.toMatch(/\d{7,}|\d{3}\.\d{3}\.\d{3}-\d{2}/)
  })
})
