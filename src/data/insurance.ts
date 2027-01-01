/**
 * Travel insurance: one card per traveller, each with one or more policies, each with one or more PDFs.
 * This repository is public: policy and ticket numbers, CPF, birth dates, card digits and the PDFs must never be written here.
 * They live only in the members-only synced data (see src/lib/insurance.ts).
 */
export type DocKind = "sulamerica" | "bilhete" | "elegibilidade"

export interface PolicyDoc {
  id: string // used as the storage key, never change it
  kind: DocKind
  label: string
}

export interface Policy {
  id: string
  name: string
  /** Line to call before using the insurance, in international format */
  phone?: string
  phoneNote?: string
  start?: string // YYYY-MM-DD
  end?: string // YYYY-MM-DD
  /** Limits as printed on the certificate */
  coverages?: { label: string; limit: string }[]
  assistance?: string[]
  warnings?: string[]
  docs: PolicyDoc[]
}

export interface Traveller {
  id: string
  name: string
  policies: Policy[]
}

const mastercard = (person: string): Policy => ({
  id: `${person}-mastercard`,
  name: "Mastercard Platinum (AIG)",
  phone: "+1 636 722 7111",
  phoneNote: "Atende em português e aceita ligação a cobrar.",
  start: "2027-01-01",
  end: "2028-01-01",
  coverages: [
    { label: "Despesas médicas, hospitalares e odontológicas (inclui Covid-19)", limit: "$ 25.000" },
    { label: "Traslado médico", limit: "$ 50.000" },
    { label: "Regresso sanitário", limit: "$ 50.000" },
    { label: "Traslado de corpo", limit: "$ 25.000" },
    { label: "Retorno de menores / idosos", limit: "$ 10.000" },
    { label: "Acompanhante em hospitalização prolongada (passagem)", limit: "$ 3.000" },
    { label: "Acompanhante em hospitalização prolongada (até 5 diárias)", limit: "$ 150/dia" },
    { label: "Prorrogação de estadia (até 5 diárias)", limit: "$ 150/dia" },
  ],
  warnings: [
    "Só vale se a passagem inteira foi paga com esse cartão Mastercard ou com os pontos dele.",
    "Cobre os primeiros 31 dias da viagem. Despesas médicas só fora do Brasil.",
    "Não cobre bagagem, atraso de voo nem cancelamento.",
  ],
  docs: [
    { id: `${person}-mc-bilhete`, kind: "bilhete", label: "Bilhete do seguro" },
    { id: `${person}-mc-elegibilidade`, kind: "elegibilidade", label: "Certificado de elegibilidade" },
  ],
})

export const TRAVELLERS: Traveller[] = [
  {
    id: "luiz",
    name: "Luiz",
    policies: [
      {
        id: "luiz-sulamerica",
        name: "SulAmérica Viagem (via Prudential)",
        phone: "+55 11 4126 7463",
        start: "2027-01-28",
        end: "2027-02-05",
        coverages: [
          { label: "Despesas médicas, hospitalares e odontológicas (inclui Covid-19)", limit: "$ 35.000" },
          { label: "Traslado médico", limit: "$ 30.000" },
          { label: "Regresso sanitário", limit: "$ 35.000" },
          { label: "Traslado de corpo", limit: "$ 35.000" },
          { label: "Retorno do segurado", limit: "$ 1.000" },
          { label: "Retorno de acompanhante", limit: "$ 1.000" },
          { label: "Retorno de menores", limit: "$ 1.000" },
          { label: "Acompanhante em hospitalização prolongada", limit: "$ 1.000" },
          { label: "Hospedagem de acompanhante", limit: "$ 700" },
          { label: "Prorrogação de estadia", limit: "$ 600" },
          { label: "Atraso de voo", limit: "$ 200" },
        ],
        assistance: ["Localização de bagagem", "Mensagens urgentes", "Perda de documentos", "Concierge", "Telemedicina"],
        warnings: [
          "O certificado vale até 05 fev, mas o voo só pousa em Florianópolis em 06 fev.",
          "Não lista indenização por bagagem perdida, só ajuda para localizar.",
        ],
        docs: [{ id: "luiz-sulamerica", kind: "sulamerica", label: "Certificado" }],
      },
      mastercard("luiz"),
    ],
  },
  {
    id: "marieli",
    name: "Marieli",
    policies: [
      mastercard("marieli"),
      { id: "marieli-sulamerica", name: "SulAmérica Viagem", docs: [{ id: "marieli-sulamerica", kind: "sulamerica", label: "Certificado (se houver)" }] },
    ],
  },
]
