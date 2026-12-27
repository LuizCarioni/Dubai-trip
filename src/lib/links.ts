import type { WishlistItem } from "@/lib/types"

export function mapsUrl(place: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`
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
