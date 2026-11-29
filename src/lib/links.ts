export function mapsUrl(place: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`
}

export function uberUrl(place: string) {
  return `https://m.uber.com/ul/?action=setPickup&pickup=my_location&dropoff[formatted_address]=${encodeURIComponent(place)}`
}

/** Careem has no public drop-off deep link; this opens the app (or its site). */
export const CAREEM_URL = "https://app.careem.com/"
