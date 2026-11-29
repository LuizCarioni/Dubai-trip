// Trip data. Curated from /mnt/project-files/dubai/trip.json (Nov 21, 2026)
// plus changes Luiz confirmed later (Nov 22 day swap, Burj booking, Bab Al Shams Feb 2-3,
// safari on the Bab Al Shams check-in day). All times are Dubai time (UTC+4).
import type { Booking, ChecklistItem, Day, Expense, WishlistItem } from "@/lib/types"

export const TRIP = {
  start: "2027-01-29",
  end: "2027-02-05",
  departure: "2027-01-28T05:25:00-03:00", // FLN
  timezone: "Asia/Dubai",
  hotel: "Grand Heights Hotel Apartments, Barsha Heights, Dubai",
}

export const BOOKINGS: Booking[] = [
  {
    id: "FL-OUT",
    type: "flight",
    name: "FLN → GRU → DOH → DXB",
    provider: "Qatar Airways (+ LATAM)",
    ref: "7JKZJP",
    start: "2027-01-28T05:25-03:00",
    end: "2027-01-29T11:40+04:00",
    paid: "paid",
    details: [
      "LATAM FLN 05:25 → GRU 06:55 (Jan 28, Brazil time)",
      "Qatar GRU 11:00 → DOH 06:30 (Jan 29, Doha time)",
      "Qatar DOH 09:20 → DXB 11:40 (Jan 29, Dubai time)",
    ],
  },
  {
    id: "FL-RET",
    type: "flight",
    name: "DXB → DOH → GRU → FLN",
    provider: "Qatar Airways (+ LATAM)",
    ref: "7JKZJP",
    start: "2027-02-05T22:50+04:00",
    end: "2027-02-06T14:55-03:00",
    paid: "paid",
    details: [
      "Qatar DXB 22:50 → DOH 23:05 (Feb 5)",
      "Qatar DOH 01:35 → GRU 10:40 (Feb 6)",
      "LATAM GRU 13:40 → FLN 14:55 (Feb 6)",
      "Leave the hotel by ~18:15",
    ],
  },
  {
    id: "ST-GH",
    type: "stay",
    name: "Grand Heights Hotel Apartments",
    provider: "Hoteis.com",
    ref: "72081443108365",
    start: "2027-01-29T14:00",
    end: "2027-02-05T12:00",
    cost: { amount: 4398.58, currency: "BRL", note: "R$4,285.37 paid + R$113.21 (≈ AED 70) at the property" },
    paid: "paid",
    payNote: "Pay ≈ AED 70 at the property",
    cancelDeadline: "2027-01-28T18:00",
    cancelNote: "Free until Jan 28 18:00; later = first night + taxes",
    address: "Grand Heights Hotel Apartments, Barsha Heights, Dubai",
    details: [
      "Classic Studio, 2 guests, 7 nights, breakfast included",
      "Room changed to non-smoking (new receipt pending)",
      "Kitchenette: stovetop, oven, fridge, cookware",
      "12 min walk to Dubai Internet City metro",
    ],
  },
  {
    id: "ST-BAS",
    type: "stay",
    name: "Bab Al Shams Desert Resort",
    provider: "Hoteis.com",
    ref: "72081424609946",
    start: "2027-02-02T15:00",
    end: "2027-02-03T12:00",
    cost: { amount: 3737.22, currency: "BRL", note: "R$3,704.87 paid + R$32.35 (≈ AED 20) at the property" },
    paid: "paid",
    payNote: "Pay ≈ AED 20 local tax at the property",
    cancelDeadline: "2027-01-31T18:00",
    cancelNote: "Free until Jan 31 18:00; after that 100% fee",
    address: "Bab Al Shams Desert Resort, Dubai",
    details: ["Luxury King, Desert View, 1 night", "Breakfast included"],
  },
  {
    id: "A-BURJ",
    type: "activity",
    name: "Burj Khalifa At the Top, levels 124/125",
    provider: "At the Top (Emaar)",
    ref: "9514787",
    start: "2027-01-30T14:00",
    cost: { amount: 378, currency: "AED" },
    paid: "paid",
    cancelDeadline: "2027-01-29T14:00",
    cancelNote: "Only ≥24h before, by email to tickets@atthetop.ae",
    contact: "tickets@atthetop.ae",
    address: "Burj Khalifa At the Top, Dubai Mall",
    details: [
      "2 adults, SILVER, valid only for this date and time",
      "No outside food or drink; large bags to the luggage counter",
      "Haze is not refunded; swap to Feb 4 needs a change ≥24h ahead",
    ],
  },
  {
    id: "A-HADHEERAH",
    type: "dinner",
    name: "Al Hadheerah Desert Dinner & Live Show",
    provider: "GetYourGuide",
    ref: "GYGLMRLAN3MZ",
    start: "2027-02-02T19:00",
    end: "2027-02-02T23:55",
    cost: { amount: 1512.6, currency: "BRL" },
    paid: "pay_later",
    payNote: "Charged automatically on Jan 30",
    cancelDeadline: "2027-02-01T19:00",
    cancelNote: "Free until Feb 1 19:00",
    address: "Al Hadheerah, Bab Al Shams Desert Resort, Dubai",
    details: ["Entry, buffet with soft drinks, live show", "Smart casual; outdoors, bring a light jacket"],
  },
]

export const DAYS: Day[] = [
  {
    date: "2027-01-29",
    title: "Arrival, easy and close",
    items: [
      { id: "d1-land", time: "11:40", title: "Land at DXB", place: "Dubai International Airport Terminal 1", bookingId: "FL-OUT", kind: "flight", notes: "Free tourist SIM at arrivals. Taxi to the hotel." },
      { id: "d1-checkin", time: "14:00", title: "Check in Grand Heights", place: TRIP.hotel, bookingId: "ST-GH", kind: "stay" },
      { id: "d1-carrefour", time: "14:30", title: "Carrefour groceries", place: "Carrefour Mall of the Emirates", kind: "activity", notes: "Lunch supplies for the week" },
      { id: "d1-marina", time: "17:30", title: "Dubai Marina promenade at sunset", place: "Dubai Marina Walk", kind: "activity" },
      { id: "d1-dinner", time: "19:30", title: "Dinner at JBR The Walk", place: "JBR The Walk", kind: "meal", notes: "Alternatives: Middle Child or Window (Al Quoz)" },
    ],
  },
  {
    date: "2027-01-30",
    title: "Downtown + Burj Khalifa",
    notes: "Saturday: crowds. Haze backup: swap with Feb 4 (needs ≥24h notice to At the Top).",
    items: [
      { id: "d2-kite", time: "09:30", title: "Kite Beach", place: "Kite Beach Dubai", kind: "activity" },
      { id: "d2-lunch", time: "12:30", title: "Packed lunch", kind: "meal", mappable: false },
      { id: "d2-burj", time: "14:00", title: "Burj Khalifa At the Top", place: "Burj Khalifa At the Top, Dubai Mall", bookingId: "A-BURJ", kind: "activity" },
      { id: "d2-mall", time: "15:30", title: "Dubai Mall + Aquarium", place: "Dubai Aquarium and Underwater Zoo", kind: "activity" },
      { id: "d2-fountain", time: "18:00", title: "Dubai Fountain at sunset", place: "The Dubai Fountain", kind: "activity", notes: "Shows every 30 min from 18:00" },
      { id: "d2-dinner", time: "19:30", title: "Downtown dinner", place: "Downtown Dubai", kind: "meal", notes: "Wishlist: Birch, Leña, The Guild, 11 Woodfire" },
    ],
  },
  {
    date: "2027-01-31",
    title: "Outlet + Palm",
    items: [
      { id: "d3-outlet", time: "10:00", title: "Dubai Outlet Mall", place: "Dubai Outlet Mall", kind: "activity" },
      { id: "d3-lunch", time: "14:00", title: "Late lunch at home", kind: "meal", mappable: false },
      { id: "d3-view", time: "16:30", title: "The View at The Palm", place: "The View at The Palm", kind: "activity", notes: "Not booked yet" },
      { id: "d3-boardwalk", time: "18:00", title: "Palm West Beach boardwalk", place: "Palm West Beach", kind: "activity" },
      { id: "d3-dinner", time: "19:30", title: "Marina dinner", place: "Dubai Marina", kind: "meal", notes: "Wishlist: Rüya (same tower as The View), Bait Maryam" },
    ],
  },
  {
    date: "2027-02-01",
    title: "Abu Dhabi: Mosque + Louvre",
    notes: "Luiz drives (needs CNH + PID). Mosque first, then Louvre.",
    items: [
      { id: "d4-car", time: "08:00", title: "Pick up rental car", kind: "move", notes: "Rental being arranged by Luiz", mappable: false },
      { id: "d4-mosque", time: "10:00", title: "Sheikh Zayed Grand Mosque", place: "Sheikh Zayed Grand Mosque, Abu Dhabi", kind: "activity", notes: "Free, but book a time slot online. Dress code: long sleeves, long trousers/skirt, women cover hair." },
      { id: "d4-lunch", time: "12:30", title: "Packed lunch (in the car)", kind: "meal", mappable: false },
      { id: "d4-louvre", time: "13:30", title: "Louvre Abu Dhabi", place: "Louvre Abu Dhabi", kind: "activity", notes: "AED 70 pp, open until 18:30" },
      { id: "d4-dinner", time: "19:00", title: "Dinner in Abu Dhabi, drive back", kind: "meal", mappable: false },
    ],
  },
  {
    date: "2027-02-02",
    title: "Desert night",
    items: [
      { id: "d5-lunch", time: "12:00", title: "Early lunch at home", kind: "meal", mappable: false },
      { id: "d5-checkin", time: "15:00", title: "Check in Bab Al Shams", place: "Bab Al Shams Desert Resort, Dubai", bookingId: "ST-BAS", kind: "stay" },
      { id: "d5-safari", time: "16:30", title: "Private Desert Drive", place: "Bab Al Shams Desert Resort, Dubai", kind: "activity", notes: "Hotel activity, AED 1,100 for 2, 60 min. Not booked yet." },
      { id: "d5-dinner", time: "19:00", title: "Al Hadheerah dinner + show", place: "Al Hadheerah, Bab Al Shams Desert Resort", bookingId: "A-HADHEERAH", kind: "meal" },
    ],
  },
  {
    date: "2027-02-03",
    title: "Flowers + Global Village",
    items: [
      { id: "d6-checkout", time: "12:00", title: "Check out Bab Al Shams", bookingId: "ST-BAS", kind: "stay", mappable: false },
      { id: "d6-lunch", time: "13:00", title: "Lunch at home", place: TRIP.hotel, kind: "meal" },
      { id: "d6-garden", time: "15:00", title: "Dubai Miracle Garden", place: "Dubai Miracle Garden", kind: "activity", notes: "In daylight. AED 100 pp. Not booked yet." },
      { id: "d6-gv", time: "18:00", title: "Global Village + food stalls", place: "Global Village Dubai", kind: "activity", notes: "Opens 16:00 Mon-Thu" },
    ],
  },
  {
    date: "2027-02-04",
    title: "Old Dubai",
    notes: "Haze backup day for the Burj (swap with Jan 30).",
    items: [
      { id: "d7-frame", time: "09:30", title: "Dubai Frame", place: "Dubai Frame", kind: "activity", notes: "AED 52.50 pp. Not booked yet." },
      { id: "d7-fahidi", time: "11:00", title: "Al Fahidi historical district", place: "Al Fahidi Historical Neighbourhood", kind: "activity" },
      { id: "d7-lunch", time: "12:30", title: "Packed lunch", kind: "meal", mappable: false },
      { id: "d7-seef", time: "14:00", title: "Al Seef", place: "Al Seef Dubai", kind: "activity" },
      { id: "d7-abra", time: "16:00", title: "Abra across the Creek + souks", place: "Dubai Old Souk Abra Station", kind: "activity", notes: "AED 2 pp, cash" },
      { id: "d7-dinner", time: "19:00", title: "Al Ustad Special Kebab", place: "Al Ustad Special Kebab, Bur Dubai", kind: "meal" },
    ],
  },
  {
    date: "2027-02-05",
    title: "Departure",
    items: [
      { id: "d8-checkout", time: "12:00", title: "Check out Grand Heights", bookingId: "ST-GH", kind: "stay", mappable: false, notes: "Ask to keep the bags until evening" },
      { id: "d8-madinat", time: "14:00", title: "Souk Madinat Jumeirah", place: "Souk Madinat Jumeirah", kind: "activity" },
      { id: "d8-dinner", time: "16:30", title: "Early dinner", place: "Souk Madinat Jumeirah", kind: "meal", notes: "Alternative: 3 Fils (walk-in, before 18:00)" },
      { id: "d8-leave", time: "18:15", title: "Leave for the airport", place: "Dubai International Airport Terminal 1", kind: "move" },
      { id: "d8-flight", time: "22:50", title: "Flight DXB → DOH", bookingId: "FL-RET", kind: "flight", mappable: false },
    ],
  },
]

export const WISHLIST: WishlistItem[] = [
  // Attractions
  { id: "A-BURJ", kind: "attraction", name: "Burj Khalifa levels 124/125", area: "Downtown", price: "AED 189 pp", bestDay: "2027-01-30", status: "booked" },
  { id: "A-FRAME", kind: "attraction", name: "Dubai Frame", area: "Zabeel Park", price: "AED 52.50 pp", bestDay: "2027-02-04", status: "want" },
  { id: "A-MOSQUE", kind: "attraction", name: "Sheikh Zayed Grand Mosque", area: "Abu Dhabi", price: "Free (slot needed)", bestDay: "2027-02-01", status: "want", notes: "Dress code" },
  { id: "A-LOUVRE", kind: "attraction", name: "Louvre Abu Dhabi", area: "Abu Dhabi, Saadiyat", price: "AED 70 pp", bestDay: "2027-02-01", status: "want", hours: "Mon-Thu 10:00-18:30" },
  { id: "A-SAFARI", kind: "attraction", name: "Bab Al Shams Private Desert Drive", area: "Desert", price: "AED 1,100 for 2", bestDay: "2027-02-02", status: "want", notes: "60 min, slots 08:00-17:00" },
  { id: "A-HADHEERAH", kind: "attraction", name: "Al Hadheerah dinner + show", area: "Bab Al Shams", price: "R$1,512.60 for 2", bestDay: "2027-02-02", status: "booked" },
  { id: "A-VIEW", kind: "attraction", name: "The View at The Palm", area: "Palm Jumeirah", price: "AED 100 pp", bestDay: "2027-01-31", status: "want" },
  { id: "A-GARDEN", kind: "attraction", name: "Dubai Miracle Garden", area: "Al Barsha South", price: "AED 100 pp", bestDay: "2027-02-03", status: "want", hours: "Daily 09:00-21:00" },
  { id: "A-GV", kind: "attraction", name: "Global Village", area: "Dubailand", price: "AED 25-30 pp", bestDay: "2027-02-03", status: "want", hours: "Mon-Thu from 16:00" },
  { id: "A-AQUARIUM", kind: "attraction", name: "Dubai Aquarium & Underwater Zoo", area: "Dubai Mall", bestDay: "2027-01-30", status: "want" },
  { id: "A-ABRA", kind: "attraction", name: "Abra across Dubai Creek", area: "Old Dubai", price: "AED 2 pp", bestDay: "2027-02-04", status: "want" },
  { id: "A-MOTF", kind: "attraction", name: "Museum of the Future", area: "Sheikh Zayed Rd", price: "AED 149 pp", bestDay: "2027-01-30", status: "want", notes: "Closed for revamp; only if it reopens before the trip" },
  { id: "A-QASR", kind: "attraction", name: "Qasr Al Watan", area: "Abu Dhabi", price: "AED 65 pp", status: "skipped" },
  // Restaurants
  { id: "R-LOWE", kind: "restaurant", name: "LOWE", area: "Wadi Al Safa 3 (far inland)", cuisine: "Wood-fire farm-to-table", price: "AED 500-700 for 2", bestDay: "2027-02-03", status: "want", hours: "Closed Mon-Tue", notes: "Book online. Alternative to Global Village stalls." },
  { id: "R-3FILS", kind: "restaurant", name: "3 Fils", area: "Jumeirah Fishing Harbour", cuisine: "Asian / Japanese small plates", price: "AED 300-500 for 2", bestDay: "2027-02-05", status: "want", hours: "Daily 12:00-23:30", notes: "Walk-in only; before 18:00 or after 21:30" },
  { id: "R-BIRCH", kind: "restaurant", name: "Birch", area: "Ritz-Carlton DIFC", cuisine: "Fusion tasting menu", price: "AED 1,000-1,500 for 2", bestDay: "2027-01-30", status: "want", notes: "Book 1-3 weeks ahead; hours conflict between sources" },
  { id: "R-11WOOD", kind: "restaurant", name: "11 Woodfire", area: "Jumeirah 1", cuisine: "Wood-fire grill", price: "AED 700-1,000 for 2", bestDay: "2027-01-30", status: "want", hours: "Daily 12:00-00:00" },
  { id: "R-21GRAMS", kind: "restaurant", name: "21 Grams", area: "Umm Suqeim 2", cuisine: "Balkan bistro", price: "AED 200-300 for 2", status: "want", hours: "No dinner (closes 16:00/18:00)", notes: "Lunch treat only" },
  { id: "R-BAITMARYAM", kind: "restaurant", name: "Bait Maryam", area: "JLT", cuisine: "Levantine home cooking", price: "AED 150-250 for 2", bestDay: "2027-01-31", status: "want", hours: "Daily 10:00-22:30" },
  { id: "R-MIDDLECHILD", kind: "restaurant", name: "Middle Child", area: "Alserkal Avenue, Al Quoz", cuisine: "Comfort food bistro", price: "AED 250-400 for 2", bestDay: "2027-01-29", status: "want", hours: "Closed Mon-Tue", notes: "No reservations" },
  { id: "R-LENA", kind: "restaurant", name: "Leña Dubai", area: "One&Only One Za'abeel", cuisine: "Spanish grill", price: "AED 700-1,000 for 2", bestDay: "2027-01-30", status: "want", notes: "Book ahead" },
  { id: "R-RUYA", kind: "restaurant", name: "Rüya", area: "St. Regis The Palm", cuisine: "Anatolian Turkish", price: "AED 400-600 for 2", bestDay: "2027-01-31", status: "want", hours: "Dinner 19:00-23:00", notes: "Right after The View" },
  { id: "R-WINDOW", kind: "restaurant", name: "Window", area: "Alserkal Avenue, Al Quoz", cuisine: "Live-fire comfort food", price: "AED 300-500 for 2", bestDay: "2027-01-29", status: "want", notes: "Limited seats; hours not found" },
  { id: "R-GUILD", kind: "restaurant", name: "The Guild", area: "DIFC", cuisine: "Meat and seafood", price: "AED 500-700 for 2", bestDay: "2027-01-30", status: "want", notes: "Call +971 4 321 9142" },
  { id: "R-ALUSTAD", kind: "restaurant", name: "Al Ustad Special Kebab", area: "Bur Dubai", cuisine: "Iranian kebab", price: "AED 100-130 for 2", bestDay: "2027-02-04", status: "want", notes: "Walk-in" },
  { id: "R-GVSTALLS", kind: "restaurant", name: "Global Village food stalls", area: "Global Village", cuisine: "Street food", price: "AED 80-150 for 2", bestDay: "2027-02-03", status: "want" },
]

export const CHECKLIST: ChecklistItem[] = [
  { id: "c-pid", title: "Get the International Driving Permit (PID)", due: "December" },
  { id: "c-car", title: "Book the rental car for Feb 1" },
  { id: "c-mosque", title: "Book a Sheikh Zayed Grand Mosque time slot (Feb 1)" },
  { id: "c-louvre", title: "Buy Louvre Abu Dhabi tickets (Feb 1)" },
  { id: "c-safari", title: "Book the Bab Al Shams desert drive (Feb 2 afternoon)" },
  { id: "c-frame", title: "Buy Dubai Frame tickets (Feb 4, 09:30)" },
  { id: "c-garden", title: "Buy Miracle Garden tickets (Feb 3)", notes: "Check the season's closing date" },
  { id: "c-view", title: "Decide on The View at The Palm (Jan 31)" },
  { id: "c-dinners", title: "Pick and book special dinners", notes: "Birch needs 1-3 weeks" },
  { id: "c-receipt", title: "Get the new Grand Heights receipt (non-smoking room)" },
  { id: "c-esim", title: "Install Airalo eSIMs (GF 10GB/15d, Luiz unlimited 7d)" },
  { id: "c-insurance", title: "Save the Prudential travel insurance policy offline" },
  { id: "c-voice", title: "Download the Arabic voice on both iPhones", notes: "Settings > Accessibility > Spoken Content > Voices > Arabic" },
  { id: "c-app", title: "Open this app on both phones a few days before the flight", notes: "iOS can clear unused home-screen app data" },
  { id: "c-cash", title: "Get some AED cash (abra, souks, tips)" },
]

/** Prepaid bookings, seeded once into the expense table as "before trip". */
export const SEED_EXPENSES: Omit<Expense, "updatedAt">[] = [
  { id: "seed-st-gh", at: "2026-11-22T12:00", amount: 4285.37, currency: "BRL", category: "Lodging", method: "BR credit card", note: "Grand Heights, 7 nights (prepaid)", phase: "before", source: "seed", bookingId: "ST-GH" },
  { id: "seed-st-bas", at: "2026-11-21T12:00", amount: 3704.87, currency: "BRL", category: "Lodging", method: "BR credit card", note: "Bab Al Shams, 1 night (prepaid)", phase: "before", source: "seed", bookingId: "ST-BAS" },
  { id: "seed-a-burj", at: "2026-11-22T12:00", amount: 378, currency: "AED", category: "Activities", method: "BR credit card", note: "Burj Khalifa tickets x2 (check card used)", phase: "before", source: "seed", bookingId: "A-BURJ" },
  { id: "seed-a-hadheerah", at: "2027-01-30T09:00", amount: 1512.6, currency: "BRL", category: "Activities", method: "BR credit card", note: "Al Hadheerah dinner + show (auto-charged Jan 30)", phase: "before", source: "seed", bookingId: "A-HADHEERAH" },
]

export function dayByDate(date: string) {
  return DAYS.find((d) => d.date === date)
}

export function bookingById(id?: string) {
  return id ? BOOKINGS.find((b) => b.id === id) : undefined
}
