import { describe, expect, it } from "vitest"
import { BOOKINGS, DAYS, RETIRED_SEEDS, SEED_EXPENSES, WISHLIST, shouldRetire } from "@/data/trip"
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
