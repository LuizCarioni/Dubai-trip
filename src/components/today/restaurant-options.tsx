import { MapPin } from "lucide-react"
import { InstagramIcon } from "@/components/instagram-icon"
import { Button } from "@/components/ui/button"
import { wishById } from "@/data/trip"
import { instagramUrl, mapsUrl, wishPlace } from "@/lib/links"
import type { WishlistItem } from "@/lib/types"

/** Restaurants picked for a meal, then the backups, each with Instagram (photos, menu) and map links. */
export function RestaurantOptions({ ids, firstChoices = 1 }: { ids: string[]; firstChoices?: number }) {
  const items = ids.map(wishById).filter((w): w is WishlistItem => !!w)
  const backups = items.slice(firstChoices)
  return (
    <div className="space-y-1">
      {items.slice(0, firstChoices).map((w) => <Row key={w.id} w={w} />)}
      {backups.length > 0 && <p className="pt-1 text-xs font-medium text-muted-foreground">Outras opções</p>}
      {backups.map((w) => <Row key={w.id} w={w} />)}
    </div>
  )
}

function Row({ w }: { w: WishlistItem }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="min-w-0">
        <p className="text-sm leading-snug">{w.name}</p>
        {w.cuisine && <p className="text-xs text-muted-foreground">{w.cuisine}</p>}
        {w.price && <p className="text-xs text-muted-foreground">{w.price}</p>}
      </div>
      <div className="flex shrink-0 gap-1">
        {w.instagram && (
          <Button asChild size="icon" variant="outline">
            <a href={instagramUrl(w.instagram)} target="_blank" rel="noreferrer" aria-label={`Instagram: ${w.name}`}>
              <InstagramIcon className="size-4" />
            </a>
          </Button>
        )}
        <Button asChild size="icon" variant="outline">
          <a href={mapsUrl(wishPlace(w))} target="_blank" rel="noreferrer" aria-label={`Mapa: ${w.name}`}>
            <MapPin className="size-4" />
          </a>
        </Button>
      </div>
    </div>
  )
}
