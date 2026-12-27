import { Car, CarTaxiFront, ChevronDown, Footprints, MapPin, Route, Ship, TrainFront, type LucideIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { dayRouteUrl, legUrl } from "@/lib/links"
import type { DayRoute, RouteMode } from "@/lib/types"

const MODE: Record<RouteMode, { label: string; icon: LucideIcon }> = {
  taxi: { label: "Táxi", icon: CarTaxiFront },
  walk: { label: "A pé", icon: Footprints },
  metro: { label: "Metrô", icon: TrainFront },
  abra: { label: "Abra", icon: Ship },
  car: { label: "Carro alugado", icon: Car },
}

/** The whole-day map button, then the day's legs (collapsed so the plan stays in view). */
export function DayRoutes({ route }: { route: DayRoute }) {
  return (
    <div className="space-y-2">
      <Button asChild variant="outline" className="w-full">
        <a href={dayRouteUrl(route.stops)} target="_blank" rel="noreferrer">
          <Route className="size-4" /> Dia inteiro no Google Maps
        </a>
      </Button>
      <details className="group rounded-lg border bg-card">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between px-3 text-sm font-medium [&::-webkit-details-marker]:hidden">
          Trajetos do dia ({route.legs.length})
          <ChevronDown className="size-4 text-muted-foreground transition-transform group-open:rotate-180" />
        </summary>
        <ol className="divide-y border-t">
          {route.legs.map((leg, i) => {
            const { label, icon: Icon } = MODE[leg.mode]
            return (
              <li key={i} className="flex items-center gap-3 px-3 py-2.5">
                <Icon className="size-5 shrink-0 text-primary" aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className="text-sm leading-snug">{leg.from.name} → {leg.to.name}</p>
                  <p className="text-xs text-muted-foreground">{[label, leg.time, leg.cost].filter(Boolean).join(" · ")}</p>
                  {leg.notes && <p className="text-xs text-muted-foreground">{leg.notes}</p>}
                  {leg.option && <Badge variant="outline" className="mt-1">Se for {leg.option}</Badge>}
                </div>
                <Button asChild size="icon" variant="outline" className="shrink-0">
                  <a href={legUrl(leg)} target="_blank" rel="noreferrer" aria-label={`Rota: ${leg.from.name} até ${leg.to.name}`}>
                    <MapPin className="size-4" />
                  </a>
                </Button>
              </li>
            )
          })}
        </ol>
        <p className="border-t px-3 py-2 text-xs text-muted-foreground">Preços para 2. Tempos e preços são estimativas, sem trânsito ao vivo.</p>
      </details>
    </div>
  )
}
