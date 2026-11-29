"use client"
import { useEffect, useRef } from "react"
import { DAYS } from "@/data/trip"
import { cn } from "@/lib/utils"
import { formatDay } from "@/lib/time"

export function DayStrip({ value, onChange, today }: { value: string; onChange: (d: string) => void; today?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const box = ref.current
    const el = box?.querySelector<HTMLElement>(`[data-date="${value}"]`)
    if (box && el) box.scrollTo({ left: el.offsetLeft - box.clientWidth / 2 + el.clientWidth / 2, behavior: "smooth" })
  }, [value])
  return (
    <div ref={ref} className="relative -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
      {DAYS.map((d, i) => {
        const [wd, , day] = formatDay(d.date).split(" ")
        const active = d.date === value
        return (
          <button
            key={d.date}
            data-date={d.date}
            onClick={() => onChange(d.date)}
            className={cn(
              "flex min-w-14 flex-col items-center rounded-xl border px-2 py-1.5 text-xs transition-colors",
              active ? "border-primary bg-primary text-primary-foreground" : "bg-card",
              d.date === today && !active && "border-primary",
            )}
          >
            <span className="opacity-80">{wd}</span>
            <span className="text-base font-semibold leading-tight">{day}</span>
            <span className="opacity-70">D{i + 1}</span>
          </button>
        )
      })}
    </div>
  )
}
