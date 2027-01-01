/**
 * Travel insurance, one policy per traveller.
 * This repository is public: policy numbers, CPF, birth dates and the PDF itself must never be written here.
 * They live only in the members-only synced data (see src/lib/insurance.ts).
 */
export interface Policy {
  person: string // id used in storage, never change it
  name: string
  insurer?: string
  /** 24h line to call before using the insurance, in international format */
  phone?: string
  start?: string // YYYY-MM-DD
  end?: string // YYYY-MM-DD
  /** Limits as printed on the certificate */
  coverages?: { label: string; limit: string }[]
  assistance?: string[]
  warnings?: string[]
}

export const POLICIES: Policy[] = [
  {
    person: "luiz",
    name: "Luiz",
    insurer: "SulAmérica Viagem (via Prudential)",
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
  },
  { person: "marieli", name: "Marieli" },
]
