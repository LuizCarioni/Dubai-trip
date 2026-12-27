export type Currency = "AED" | "USD" | "BRL"
export const CURRENCIES: Currency[] = ["AED", "USD", "BRL"]

export const CATEGORIES = [
  "Food",
  "Groceries",
  "Transportation",
  "Activities",
  "Gifts/Shopping",
  "Lodging",
  "Other",
] as const
export type Category = (typeof CATEGORIES)[number]

export const PAYMENT_METHODS = ["Arq card", "AED cash", "BR credit card"] as const
export type PaymentMethod = (typeof PAYMENT_METHODS)[number]

export type Phase = "before" | "during"

export interface Expense {
  id: string
  /** ISO date-time in Dubai time, e.g. 2027-01-30T14:05 */
  at: string
  amount: number
  currency: Currency
  category: Category
  method: PaymentMethod
  note: string
  chargedAmount?: number
  chargedCurrency?: Currency
  phase: Phase
  source: "manual" | "text" | "photo" | "seed"
  bookingId?: string
  hasReceipt?: boolean
  /** Exchange rates frozen when the expense was saved, so past totals don't move with the market. */
  rates?: { usdAed: number; usdBrl: number }
  updatedAt: number
  dirty?: 0 | 1
  deleted?: 0 | 1
}

export interface Draft {
  id: string
  createdAt: number
  text?: string
  hasImage: boolean
}

export interface PlanItem {
  id: string
  time?: string // "HH:MM" Dubai time
  title: string
  place?: string
  bookingId?: string
  notes?: string
  kind?: "flight" | "stay" | "activity" | "meal" | "move" | "free"
  /** If false, hide ride/map actions (e.g. "packed lunch") */
  mappable?: boolean
  /** Wishlist ids for this meal: first choices, then backups */
  restaurants?: string[]
  /** How many of `restaurants` are first choices (default 1); the rest show as backups */
  firstChoices?: number
}

export interface Day {
  date: string // YYYY-MM-DD
  title: string
  items: PlanItem[]
  notes?: string
}

export type RouteMode = "taxi" | "walk" | "metro" | "abra" | "car"

export interface RouteStop {
  name: string // shown in the app
  query: string // Google Maps search text
}

export interface RouteLeg {
  from: RouteStop
  to: RouteStop
  mode: RouteMode
  time: string
  /** For two people */
  cost?: string
  notes?: string
  /** Set when the leg only applies to one of the day's alternatives */
  option?: string
}

export interface DayRoute {
  date: string // YYYY-MM-DD
  /** Stops of the whole-day map, in order */
  stops: RouteStop[]
  legs: RouteLeg[]
}

export type BookingType = "flight" | "stay" | "activity" | "dinner" | "other"

export interface Booking {
  id: string
  type: BookingType
  name: string
  provider?: string
  ref?: string
  start: string // ISO local Dubai or with offset
  end?: string
  cost?: { amount: number; currency: Currency; note?: string }
  paid: "paid" | "pay_later" | "pay_on_site" | "unknown"
  payNote?: string
  cancelDeadline?: string // ISO Dubai time
  cancelNote?: string
  contact?: string
  address?: string
  details?: string[]
}

export type WishStatus = "want" | "booked" | "done" | "skipped"

export interface WishlistItem {
  id: string
  kind: "attraction" | "restaurant"
  name: string
  area?: string
  cuisine?: string
  price?: string
  bestDay?: string
  status: WishStatus
  notes?: string
  hours?: string
  /** Instagram handle, without @ */
  instagram?: string
  /** Map search text, when name + area is not enough */
  place?: string
}

export interface ChecklistItem {
  id: string
  title: string
  due?: string
  notes?: string
}

export interface Settings {
  id: "settings"
  usdAed: number
  usdBrl: number
  displayCurrency: Currency
  defaultCurrency: Currency
  defaultMethod: PaymentMethod
  lastCategory?: Category
  passcode?: string
  /** Auto-update rates hourly (default on). Turned off when rates are typed by hand. */
  ratesAuto?: boolean
  ratesUpdatedAt?: number
  ratesSource?: string
  ratesAsOf?: string
}

// Display labels (pt-BR). Stored values stay in English so saved data and sync never change.
export const CATEGORY_LABEL: Record<Category, string> = {
  Food: "Comida",
  Groceries: "Mercado",
  Transportation: "Transporte",
  Activities: "Passeios",
  "Gifts/Shopping": "Compras/Presentes",
  Lodging: "Hospedagem",
  Other: "Outros",
}

export const METHOD_LABEL: Record<PaymentMethod, string> = {
  "Arq card": "Cartão Arq",
  "AED cash": "Dinheiro (AED)",
  "BR credit card": "Cartão de crédito BR",
}

export const WISH_LABEL: Record<WishStatus, string> = {
  want: "Quero",
  booked: "Reservado",
  done: "Feito",
  skipped: "Descartado",
}
