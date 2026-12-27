"use client"
import { useEffect, useMemo, useState } from "react"
import { Plane } from "lucide-react"
import { AppHeader } from "@/components/app-header"
import { AddExpenseButton } from "@/components/add-expense"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { DayRoutes } from "@/components/today/day-routes"
import { DayStrip } from "@/components/today/day-strip"
import { PlanItemCard } from "@/components/today/plan-item-card"
import { CHECKLIST, DAYS, TRIP } from "@/data/trip"
import { routeOf } from "@/data/routes"
import { setState } from "@/lib/db"
import { useExpenses, useNow, useSettings, useStateMap } from "@/lib/hooks"
import { expenseValue, fmt } from "@/lib/money"
import { daysUntil, dubaiNow, formatDay } from "@/lib/time"
import { cn } from "@/lib/utils"

export default function TodayPage() {
  const now = useNow()
  if (!now) return <AppHeader title="Hoje" />
  return <Today now={now} />
}

function Today({ now }: { now: Date }) {
  const { date: today, time } = dubaiNow(now)
  const inTrip = today >= TRIP.start && today <= TRIP.end
  const [day, setDay] = useState<string>(TRIP.start)
  const [allChecks, setAllChecks] = useState(false)
  useEffect(() => {
    if (inTrip) setDay(today)
  }, [inTrip, today])

  const done = useStateMap("plan:")
  const checks = useStateMap("check:")
  const settings = useSettings()
  const expenses = useExpenses()
  const d = DAYS.find((x) => x.date === day) ?? DAYS[0]
  const route = routeOf(d.date)
  const isToday = day === today

  const nextId = useMemo(() => {
    if (!isToday) return undefined
    return d.items.find((i) => done[i.id] !== "1" && (i.time ?? "99:99") >= time.slice(0, 5))?.id
      ?? d.items.find((i) => done[i.id] !== "1")?.id
  }, [d, done, isToday, time])

  const daySpend = expenses
    .filter((e) => e.at.startsWith(day) && e.phase === "during")
    .reduce((s, e) => s + expenseValue(e, settings.displayCurrency, settings), 0)

  const untilTrip = daysUntil("2027-01-28", now)
  const checked = CHECKLIST.filter((c) => checks[c.id] === "1").length

  return (
    <>
      <AppHeader title="Hoje">
        <AddExpenseButton />
      </AppHeader>
      <main className="mx-auto max-w-lg space-y-4 px-4 py-4">
        {untilTrip > 0 && (
          <Card className="gap-3 bg-primary text-primary-foreground">
            <CardContent className="flex items-center gap-3">
              <Plane className="size-8" />
              <div>
                <p className="text-3xl font-bold leading-none">{untilTrip} {untilTrip === 1 ? "dia" : "dias"}</p>
                <p className="text-sm opacity-90">para o voo (28 jan, 05:25 de FLN)</p>
              </div>
            </CardContent>
          </Card>
        )}

        {untilTrip > -1 && (
          <Card className="gap-3">
            <CardHeader>
              <CardTitle className="flex items-center justify-between text-base">
                Antes de viajar <span className="text-sm font-normal text-muted-foreground">{checked}/{CHECKLIST.length}</span>
              </CardTitle>
              <Progress value={(checked / CHECKLIST.length) * 100} />
            </CardHeader>
            <CardContent className="space-y-1">
              {CHECKLIST.filter((c) => allChecks || checks[c.id] !== "1").slice(0, allChecks ? undefined : 4).map((c) => {
                const on = checks[c.id] === "1"
                return (
                  <label key={c.id} className="flex cursor-pointer items-start gap-3 rounded-md py-1.5">
                    <input
                      type="checkbox"
                      checked={on}
                      onChange={() => setState(`check:${c.id}`, on ? "0" : "1")}
                      className="mt-0.5 size-4 shrink-0 accent-[var(--primary)]"
                    />
                    <span className={cn("text-sm", on && "text-muted-foreground line-through")}>
                      {c.title}
                      {c.due && <span className="text-muted-foreground"> · {c.due}</span>}
                      {c.notes && <span className="block text-xs text-muted-foreground">{c.notes}</span>}
                    </span>
                  </label>
                )
              })}
              <button onClick={() => setAllChecks(!allChecks)} className="pt-1 text-sm text-primary">
                {allChecks ? "Mostrar menos" : `Ver todos (${CHECKLIST.length})`}
              </button>
            </CardContent>
          </Card>
        )}

        <DayStrip value={day} onChange={setDay} today={inTrip ? today : undefined} />

        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              {formatDay(d.date)}{isToday && " · hoje"}
            </p>
            <h2 className="text-xl font-semibold">{d.title}</h2>
          </div>
          <div className="shrink-0 pl-3 text-right">
            <p className="text-xs text-muted-foreground">Gasto</p>
            <p className="whitespace-nowrap font-semibold">{fmt(daySpend, settings.displayCurrency)}</p>
          </div>
        </div>
        {d.notes && <p className="rounded-lg bg-accent px-3 py-2 text-sm text-accent-foreground">{d.notes}</p>}

        {route && <DayRoutes key={route.date} route={route} />}

        <div className="space-y-3">
          {d.items.map((item) => (
            <PlanItemCard key={item.id} item={item} done={done[item.id] === "1"} highlight={item.id === nextId} />
          ))}
        </div>
        <p className="pt-2 text-center text-xs text-muted-foreground">Todos os horários no fuso de Dubai (UTC+4)</p>
      </main>
    </>
  )
}
