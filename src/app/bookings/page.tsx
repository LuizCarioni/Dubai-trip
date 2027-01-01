"use client"
import { AlertTriangle, Mail } from "lucide-react"
import { AppHeader } from "@/components/app-header"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CopyRef } from "@/components/copy-ref"
import { InsuranceSection } from "@/components/insurance-section"
import { PlaceActions } from "@/components/place-actions"
import { BOOKINGS } from "@/data/trip"
import { useNow, useSettings } from "@/lib/hooks"
import { convert, fmt } from "@/lib/money"
import { formatWhen, isFuture } from "@/lib/time"
import type { Booking, BookingType } from "@/lib/types"

const GROUPS: { type: BookingType; label: string }[] = [
  { type: "flight", label: "Voos" },
  { type: "stay", label: "Hospedagem" },
  { type: "activity", label: "Passeios" },
  { type: "dinner", label: "Jantares" },
  { type: "other", label: "Outros" },
]

const PAID_LABEL: Record<Booking["paid"], string> = {
  paid: "Pago",
  pay_later: "Pagar depois",
  pay_on_site: "Pagar no local",
  unknown: "?",
}

export default function BookingsPage() {
  const now = useNow()
  const s = useSettings()
  return (
    <>
      <AppHeader title="Reservas" />
      <main className="mx-auto max-w-lg space-y-6 px-4 py-4">
        <InsuranceSection />
        {GROUPS.map(({ type, label }) => {
          const list = BOOKINGS.filter((b) => b.type === type).sort((a, b) => a.start.localeCompare(b.start))
          if (!list.length) return null
          return (
            <section key={type} className="space-y-3">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">{label}</h2>
              {list.map((b) => {
                const cancelOpen = !!now && !!b.cancelDeadline && isFuture(b.cancelDeadline, now)
                return (
                  <Card key={b.id} className="gap-3 py-4">
                    <CardHeader className="px-4">
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle className="text-base leading-snug">{b.name}</CardTitle>
                        <Badge variant={b.paid === "paid" ? "secondary" : "outline"}>{PAID_LABEL[b.paid]}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {formatWhen(b.start)}
                        {b.end && <> → {formatWhen(b.end)}</>}
                      </p>
                    </CardHeader>
                    <CardContent className="space-y-3 px-4">
                      <div className="flex flex-wrap items-center gap-2">
                        {b.ref && <CopyRef value={b.ref} />}
                        {b.provider && <span className="text-xs text-muted-foreground">{b.provider}</span>}
                      </div>
                      {b.cost && (
                        <p className="text-sm">
                          <span className="font-medium">{fmt(b.cost.amount, b.cost.currency)}</span>
                          {b.cost.currency !== s.displayCurrency && (
                            <span className="text-muted-foreground"> ≈ {fmt(convert(b.cost.amount, b.cost.currency, s.displayCurrency, s), s.displayCurrency)}</span>
                          )}
                          {b.cost.note && <span className="block text-xs text-muted-foreground">{b.cost.note}</span>}
                        </p>
                      )}
                      {b.payNote && <p className="text-sm font-medium">{b.payNote}</p>}
                      {b.cancelNote && (
                        <p className={cancelOpen ? "flex gap-1.5 rounded-md bg-accent px-2 py-1.5 text-sm" : "text-xs text-muted-foreground"}>
                          {cancelOpen && <AlertTriangle className="mt-0.5 size-4 shrink-0 text-primary" />}
                          <span>Cancelamento: {b.cancelNote}</span>
                        </p>
                      )}
                      {b.details && (
                        <ul className="list-disc space-y-0.5 pl-4 text-sm text-muted-foreground">
                          {b.details.map((d) => <li key={d}>{d}</li>)}
                        </ul>
                      )}
                      {b.contact && (
                        <a href={`mailto:${b.contact}`} className="inline-flex items-center gap-1 text-sm text-primary underline-offset-2 hover:underline">
                          <Mail className="size-3.5" /> {b.contact}
                        </a>
                      )}
                      {b.address && <PlaceActions place={b.address} />}
                    </CardContent>
                  </Card>
                )
              })}
            </section>
          )
        })}
        <p className="text-center text-xs text-muted-foreground">
          Ainda não reservado: passeio no deserto, horário da Mesquita, Louvre, carro alugado. Veja a lista em Hoje.
        </p>
      </main>
    </>
  )
}
