import { describe, expect, it } from "vitest"
import { BOOKINGS, DAYS, RETIRED_SEEDS, SEED_EXPENSES, WISHLIST, shouldRetire } from "@/data/trip"
import { ROUTES } from "@/data/routes"
import { dayRouteUrl, instagramUrl, legUrl, wishPlace } from "@/lib/links"
import { PHRASES } from "@/data/phrases"

describe("trip data", () => {
  it("has 8 consecutive days Jan 29 - Feb 5", () => {
    expect(DAYS.map((d) => d.date)).toEqual(["2027-01-29", "2027-01-30", "2027-01-31", "2027-02-01", "2027-02-02", "2027-02-03", "2027-02-04", "2027-02-05"])
  })
  it("every plan item booking id exists", () => {
    const ids = new Set(BOOKINGS.map((b) => b.id))
    for (const d of DAYS) for (const i of d.items) if (i.bookingId) expect(ids.has(i.bookingId), i.id).toBe(true)
  })
  it("items are in time order within a day", () => {
    for (const d of DAYS) {
      const times = d.items.map((i) => i.time ?? "")
      expect(times, d.date).toEqual([...times].sort())
    }
  })
  it("unique ids", () => {
    const all = [...DAYS.flatMap((d) => d.items.map((i) => i.id)), ...SEED_EXPENSES.map((e) => e.id), ...PHRASES.map((p) => p.id)]
    expect(new Set(all).size).toBe(all.length)
    expect(new Set(WISHLIST.map((w) => w.id)).size).toBe(WISHLIST.length)
  })
  it("confirmed facts", () => {
    const burj = BOOKINGS.find((b) => b.id === "A-BURJ")!
    expect(burj.start).toBe("2027-01-30T14:00")
    expect(BOOKINGS.find((b) => b.id === "ST-BAS")!.start.slice(0, 10)).toBe("2027-02-02")
    expect(DAYS[4].items.some((i) => /deserto/i.test(i.title))).toBe(true)
    const frame = BOOKINGS.find((b) => b.id === "A-FRAME")!
    expect(frame.ref).toBe("1MX9K1B5")
    expect(frame.start.slice(0, 10)).toBe("2027-02-03")
    expect(DAYS.find((d) => d.date === "2027-02-03")!.items.some((i) => i.bookingId === "A-FRAME")).toBe(true)
    expect(SEED_EXPENSES.find((e) => e.id === "seed-a-frame-2")).toMatchObject({ amount: 105, currency: "AED", method: "Arq card", bookingId: "A-FRAME" })
    expect(BOOKINGS.find((b) => b.id === "ST-GH")!.ref).toBe("72081595349179")
    expect(SEED_EXPENSES.filter((e) => e.bookingId === "ST-GH").map((e) => e.amount)).toEqual([3583.83])
    const dinner = BOOKINGS.find((b) => b.id === "A-HADHEERAH")!
    expect(dinner.ref).toBe("6PNNGUECX8XY")
    expect(dinner.start).toBe("2027-02-02T19:00")
    expect(dinner).toMatchObject({ paid: "pay_on_site", cost: { amount: 898, currency: "AED" } })
    expect(SEED_EXPENSES.some((e) => e.bookingId === "A-HADHEERAH")).toBe(false) // paid on arrival, not prepaid
    const car = BOOKINGS.find((b) => b.id === "T-CAR")!
    expect([car.start, car.end]).toEqual(["2027-02-01T09:00", "2027-02-04T09:00"])
  })
  it("every restaurant of a meal exists, is not skipped and is listed once", () => {
    const byId = new Map(WISHLIST.map((w) => [w.id, w]))
    for (const i of DAYS.flatMap((d) => d.items)) {
      if (!i.restaurants) continue
      expect(new Set(i.restaurants).size, i.id).toBe(i.restaurants.length)
      for (const r of i.restaurants) expect(byId.get(r)?.status ?? "missing", `${i.id} ${r}`).toMatch(/want|booked/)
    }
  })
  it("every day has restaurants with an Instagram link", () => {
    const withIg = new Set(WISHLIST.filter((w) => w.instagram).map((w) => w.id))
    for (const d of DAYS) expect(d.items.some((i) => i.restaurants?.some((r) => withIg.has(r))), d.date).toBe(true)
  })
  it("instagram values are plain handles", () => {
    for (const w of WISHLIST) if (w.instagram) expect(w.instagram, w.id).toMatch(/^[a-z0-9._]{1,30}$/)
    expect(instagramUrl("window.dxb")).toBe("https://www.instagram.com/window.dxb/")
  })
  it("map search does not add Dubai to Abu Dhabi places", () => {
    expect(wishPlace({ name: "Meylas", area: "Al Raha Beach, Abu Dhabi" })).toBe("Meylas Al Raha Beach, Abu Dhabi")
    expect(wishPlace({ name: "Window", area: "Al Quoz" })).toBe("Window Al Quoz Dubai")
  })
  it("seeded expenses are before-trip", () => expect(SEED_EXPENSES.every((e) => e.phase === "before")).toBe(true))
  it("about 40 phrases in 5 categories", () => {
    expect(PHRASES.length).toBeGreaterThanOrEqual(38)
    expect(new Set(PHRASES.map((p) => p.category)).size).toBe(5)
  })
  it("retired seeds are not seeded again", () => {
    const seeded = new Set(SEED_EXPENSES.map((e) => e.id))
    for (const r of RETIRED_SEEDS) expect(seeded.has(r.id), r.id).toBe(false)
  })
  it("retires the replaced Grand Heights and Dubai Frame rows", () => {
    expect(shouldRetire({ id: "seed-st-gh", amount: 4285.37, currency: "BRL" })).toBe(true)
    expect(shouldRetire({ id: "seed-a-frame", amount: 105, currency: "AED" })).toBe(true)
    expect(SEED_EXPENSES.some((e) => shouldRetire(e))).toBe(false)
  })
  it("retires the cancelled GetYourGuide charge only while it is unchanged", () => {
    const gyg = { id: "seed-a-hadheerah", amount: 1512.6, currency: "BRL" as const }
    expect(shouldRetire(gyg)).toBe(true)
    expect(shouldRetire({ ...gyg, deleted: 1 })).toBe(false)
    expect(shouldRetire({ ...gyg, amount: 900 })).toBe(false)
    expect(shouldRetire({ ...gyg, id: "seed-a-burj" })).toBe(false)
  })
})

describe("day routes", () => {
  it("cover every trip day", () => expect(ROUTES.map((r) => r.date)).toEqual(DAYS.map((d) => d.date)))
  it("each leg starts where an earlier one ended", () => {
    for (const r of ROUTES) {
      const seen = new Set([r.stops[0].name])
      for (const l of r.legs) {
        expect(seen.has(l.from.name), `${r.date} ${l.from.name}`).toBe(true)
        seen.add(l.to.name)
      }
    }
  })
  it("legs without alternatives are one continuous path", () => {
    for (const r of ROUTES) {
      const legs = r.legs.filter((l) => !l.option)
      for (let i = 1; i < legs.length; i++) expect(legs[i].from.name, r.date).toBe(legs[i - 1].to.name)
    }
  })
  it("whole-day map follows consecutive legs and fits Google's 9 waypoints", () => {
    for (const r of ROUTES) {
      expect(r.stops.length - 2, r.date).toBeLessThanOrEqual(9)
      const pairs = new Set(r.legs.map((l) => `${l.from.name}>${l.to.name}`))
      for (let i = 1; i < r.stops.length; i++) expect(pairs.has(`${r.stops[i - 1].name}>${r.stops[i].name}`), `${r.date} ${r.stops[i].name}`).toBe(true)
    }
  })
  it("builds Google Maps directions links", () => {
    const [a, b, c] = ["A 1", "B&2", "C"].map((x) => ({ name: x, query: x }))
    expect(dayRouteUrl([a, b, c])).toBe("https://www.google.com/maps/dir/?api=1&origin=A%201&destination=C&travelmode=driving&waypoints=B%262")
    expect(legUrl({ from: a, to: c, mode: "metro" })).toBe("https://www.google.com/maps/dir/?api=1&origin=A%201&destination=C&travelmode=transit")
  })
})
