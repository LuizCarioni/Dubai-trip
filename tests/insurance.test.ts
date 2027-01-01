import { describe, expect, it } from "vitest"
import { TRAVELLERS } from "@/data/insurance"
import { findCertificate, identifyDoc, parsePolicyRecord, policyPath, stalePolicyPaths } from "@/lib/insurance"

describe("insurance", () => {
  it("reads the number to quote from the PDF text", () => {
    expect(findCertificate("DADOS DO SEGURO  1234567   1234567890   01/01/2027 N° DA APÓLICE:   IDENTIFICADOR:")).toBe("1234567890")
    expect(findCertificate("Ticket Insurance 12345 - 0001-69 -123456789 Issuance")).toBe("12345-0001-69-123456789")
    expect(findCertificate("outro PDF qualquer")).toBeUndefined()
  })
  it("finds the right slot for each PDF", () => {
    expect(identifyDoc("SULAMÉRICA VIAGEM - PROCESSO SUSEP LUIZ AUGUSTO")).toBe("luiz-sulamerica")
    expect(identifyDoc("MasterAssist - Certificate  of Eligibility Name Marieli")).toBe("marieli-mc-elegibilidade")
    expect(identifyDoc("BILHETE Garantido por AIG Seguros Brasil Luiz Augusto")).toBe("luiz-mc-bilhete")
    expect(identifyDoc("BILHETE Garantido por AIG Seguros Brasil")).toBeUndefined()
    expect(identifyDoc("SULAMÉRICA VIAGEM Luiz e Marieli")).toBeUndefined()
    expect(identifyDoc("Cardápio do Luiz")).toBeUndefined()
  })
  it("treats empty or broken records as no policy", () => {
    expect(parsePolicyRecord(undefined)).toBeNull()
    expect(parsePolicyRecord("")).toBeNull()
    expect(parsePolicyRecord("{")).toBeNull()
    expect(parsePolicyRecord('{"version":5}')).toEqual({ version: 5 })
  })
  it("only cleans this document's older files", () => {
    const names = ["policy-luiz-1.pdf", "policy-luiz-5.pdf", "policy-luiz-9.pdf", "policy-luiz-mc-1.pdf", "abc.jpg"]
    expect(stalePolicyPaths(names, "luiz", 5)).toEqual([policyPath("luiz", 1)])
  })
  it("has unique document ids", () => {
    const ids = TRAVELLERS.flatMap((t) => t.policies.flatMap((p) => p.docs.map((d) => d.id)))
    expect(new Set(ids).size).toBe(ids.length)
  })
  it("keeps personal numbers out of the public repo data", () => {
    const text = JSON.stringify(TRAVELLERS, (k, v) => (k === "phone" ? undefined : v))
    expect(text).not.toMatch(/\d{7,}|\d{3}\.\d{3}\.\d{3}-\d{2}/)
  })
})
