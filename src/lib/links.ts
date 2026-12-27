import type { RouteLeg, RouteMode, RouteStop, WishlistItem } from "@/lib/types"

export function mapsUrl(place: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`
}

const TRAVEL_MODE: Record<RouteMode, string> = { taxi: "driving", car: "driving", walk: "walking", metro: "transit", abra: "transit" }

function directionsUrl(stops: RouteStop[], travelmode: string) {
  const q = stops.map((s) => encodeURIComponent(s.query))
  const via = q.slice(1, -1).join("%7C")
  return `https://www.google.com/maps/dir/?api=1&origin=${q[0]}&destination=${q[q.length - 1]}&travelmode=${travelmode}${via && `&waypoints=${via}`}`
}

/** Driving route through every stop. Google allows at most 9 stops between the first and the last. */
export function dayRouteUrl(stops: RouteStop[]) {
  return directionsUrl(stops, "driving")
}

export function legUrl(leg: Pick<RouteLeg, "from" | "to" | "mode">) {
  return directionsUrl([leg.from, leg.to], TRAVEL_MODE[leg.mode])
}

export function uberUrl(place: string) {
  return `https://m.uber.com/ul/?action=setPickup&pickup=my_location&dropoff[formatted_address]=${encodeURIComponent(place)}`
}

/** Careem has no public drop-off deep link; this opens the app (or its site). */
export const CAREEM_URL = "https://app.careem.com/"

export function instagramUrl(handle: string) {
  return `https://www.instagram.com/${handle}/`
}

/** Map search text for a wishlist item. "Dubai" is added only when neither city is in the text. */
export function wishPlace(w: Pick<WishlistItem, "name" | "area" | "place">) {
  if (w.place) return w.place
  const base = [w.name, w.area].filter(Boolean).join(" ")
  return /dubai|abu dhabi/i.test(base) ? base : `${base} Dubai`
}
