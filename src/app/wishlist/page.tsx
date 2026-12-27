"use client"
import { useState } from "react"
import { MapPin } from "lucide-react"
import { AppHeader } from "@/components/app-header"
import { InstagramIcon } from "@/components/instagram-icon"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { WISHLIST } from "@/data/trip"
import { setState } from "@/lib/db"
import { useStateMap } from "@/lib/hooks"
import { instagramUrl, mapsUrl, wishPlace } from "@/lib/links"
import { formatDay } from "@/lib/time"
import { WISH_LABEL, type WishStatus } from "@/lib/types"
import { cn } from "@/lib/utils"

const STATUSES: WishStatus[] = ["want", "booked", "done", "skipped"]

export default function WishlistPage() {
  const [kind, setKind] = useState<"attraction" | "restaurant">("attraction")
  const [filter, setFilter] = useState<WishStatus | "all">("all")
  const overrides = useStateMap("wish:")
  const items = WISHLIST.filter((w) => w.kind === kind)
    .map((w) => ({ ...w, status: (overrides[w.id] as WishStatus) ?? w.status }))
    .filter((w) => filter === "all" || w.status === filter)
    .sort((a, b) => Number(a.status === "skipped") - Number(b.status === "skipped") || (a.bestDay ?? "9").localeCompare(b.bestDay ?? "9"))

  return (
    <>
      <AppHeader title="Desejos" />
      <main className="mx-auto max-w-lg space-y-4 px-4 py-4">
        <Tabs value={kind} onValueChange={(v) => setKind(v as typeof kind)}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="attraction">Atrações</TabsTrigger>
            <TabsTrigger value="restaurant">Restaurantes</TabsTrigger>
          </TabsList>
        </Tabs>
        <ToggleGroup type="single" value={filter} onValueChange={(v) => setFilter((v || "all") as typeof filter)} variant="outline" size="sm" className="w-full">
          <ToggleGroupItem value="all" className="px-1 text-xs">Todos</ToggleGroupItem>
          {STATUSES.map((s) => (
            <ToggleGroupItem key={s} value={s} className="px-1 text-xs">{WISH_LABEL[s]}</ToggleGroupItem>
          ))}
        </ToggleGroup>

        <div className="space-y-3">
          {items.map((w) => (
            <Card key={w.id} className={cn("gap-2 py-3", w.status === "skipped" && "opacity-50")}>
              <CardContent className="space-y-2 px-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-medium leading-snug">{w.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {[w.area, w.cuisine].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  <a href={mapsUrl(wishPlace(w))} target="_blank" rel="noreferrer" aria-label="Abrir no mapa" className="rounded-md p-1.5 text-muted-foreground hover:bg-accent">
                    <MapPin className="size-4" />
                  </a>
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs">
                  {w.price && <span>{w.price}</span>}
                  {w.bestDay && <span className="text-primary">Melhor dia: {formatDay(w.bestDay)}</span>}
                  {w.hours && <span className="text-muted-foreground">{w.hours}</span>}
                </div>
                {w.notes && <p className="text-sm text-muted-foreground">{w.notes}</p>}
                <div className="flex items-center gap-2">
                  <Select value={w.status} onValueChange={(v) => setState(`wish:${w.id}`, v)}>
                    <SelectTrigger size="sm" className="w-36">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUSES.map((s) => (
                        <SelectItem key={s} value={s}>{WISH_LABEL[s]}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {w.instagram && (
                    <Button asChild size="sm" variant="outline" className="h-8">
                      <a href={instagramUrl(w.instagram)} target="_blank" rel="noreferrer">
                        <InstagramIcon className="size-3.5" /> Instagram
                      </a>
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
          {!items.length && <p className="py-8 text-center text-sm text-muted-foreground">Nada por aqui.</p>}
        </div>
      </main>
    </>
  )
}
