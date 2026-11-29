const TZ = "Asia/Dubai"

/** Current Dubai wall-clock time as { date: "YYYY-MM-DD", time: "HH:MM" }. */
export function dubaiNow(now: Date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now)
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ""
  return { date: `${get("year")}-${get("month")}-${get("day")}`, time: `${get("hour")}:${get("minute")}` }
}

/** "2027-01-30T14:05" in Dubai time, for new expenses. */
export function dubaiStamp(now: Date = new Date()) {
  const { date, time } = dubaiNow(now)
  return `${date}T${time}`
}

const WEEKDAYS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"]
const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"]

/** "2027-01-30" -> "sáb 30 jan" (calendar date, no time-zone shift). */
export function formatDay(date: string, withWeekday = true) {
  const [y, m, d] = date.split("-").map(Number)
  const wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay()
  return `${withWeekday ? WEEKDAYS[wd] + " " : ""}${d} ${MONTHS[m - 1]}`
}

/**
 * Formats an ISO string that is either Dubai wall time ("2027-01-30T14:00")
 * or has an explicit offset ("2027-01-28T05:25-03:00"). Offset times are shown as written (local to that place).
 */
export function formatWhen(iso: string) {
  const [date, rest = ""] = iso.split("T")
  const time = rest.slice(0, 5)
  return time ? `${formatDay(date)}, ${time}` : formatDay(date)
}

/** Whole days from Dubai today until the given date (negative if past). */
export function daysUntil(date: string, now: Date = new Date()) {
  const today = dubaiNow(now).date
  const a = Date.parse(today + "T00:00:00Z")
  const b = Date.parse(date + "T00:00:00Z")
  return Math.round((b - a) / 86400000)
}

/** Compares a Dubai wall-clock ISO ("YYYY-MM-DDTHH:MM") with now. */
export function isFuture(dubaiIso: string, now: Date = new Date()) {
  return dubaiIso > dubaiStamp(now)
}

/** "sáb, 30 jan 2027, 14:05" from a datetime-local value (already Dubai wall-clock time). */
export function formatAtPt(at: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(at)
  if (!m) return "Escolha data e hora"
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]))
  return d.toLocaleString("pt-BR", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).replace(/\./g, "")
}
