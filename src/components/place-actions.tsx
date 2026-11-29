import { Car, MapPin } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CAREEM_URL, mapsUrl, uberUrl } from "@/lib/links"

export function PlaceActions({ place }: { place: string }) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button asChild size="sm" variant="outline" className="h-8">
        <a href={mapsUrl(place)} target="_blank" rel="noreferrer">
          <MapPin className="size-3.5" /> Mapa
        </a>
      </Button>
      <Button asChild size="sm" variant="outline" className="h-8">
        <a href={uberUrl(place)} target="_blank" rel="noreferrer">
          <Car className="size-3.5" /> Uber
        </a>
      </Button>
      <Button asChild size="sm" variant="outline" className="h-8">
        <a href={CAREEM_URL} target="_blank" rel="noreferrer">
          <Car className="size-3.5" /> Careem
        </a>
      </Button>
    </div>
  )
}
