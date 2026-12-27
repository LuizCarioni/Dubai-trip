"use client"
import { Check } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { CopyRef } from "@/components/copy-ref"
import { PlaceActions } from "@/components/place-actions"
import { RestaurantOptions } from "@/components/today/restaurant-options"
import { bookingById } from "@/data/trip"
import { setState } from "@/lib/db"
import type { PlanItem } from "@/lib/types"
import { cn } from "@/lib/utils"

export function PlanItemCard({ item, done, highlight }: { item: PlanItem; done: boolean; highlight?: boolean }) {
  const booking = bookingById(item.bookingId)
  return (
    <div className="flex gap-3">
      <div className="flex w-12 shrink-0 flex-col items-end pt-3">
        <span className={cn("font-mono text-sm font-medium", done && "text-muted-foreground line-through")}>{item.time}</span>
      </div>
      <Card className={cn("flex-1 gap-2 py-3", highlight && "border-primary ring-1 ring-primary", done && "opacity-60")}>
        <CardContent className="space-y-2 px-3">
          <div className="flex items-start gap-2">
            <div className="flex-1">
              {highlight && <p className="text-[10px] font-semibold uppercase tracking-wider text-primary">A seguir</p>}
              <p className={cn("font-medium leading-snug", done && "line-through")}>{item.title}</p>
              {item.place && item.place !== item.title && <p className="text-xs text-muted-foreground">{item.place}</p>}
            </div>
            <button
              aria-label={done ? "Desmarcar" : "Marcar como feito"}
              onClick={() => setState(`plan:${item.id}`, done ? "0" : "1")}
              className={cn(
                "flex size-7 shrink-0 items-center justify-center rounded-full border",
                done ? "border-primary bg-primary text-primary-foreground" : "text-transparent",
              )}
            >
              <Check className="size-4" />
            </button>
          </div>
          {item.notes && <p className="text-sm text-muted-foreground">{item.notes}</p>}
          {item.restaurants && !done && <RestaurantOptions ids={item.restaurants} firstChoices={item.firstChoices} />}
          {booking?.ref && <CopyRef value={booking.ref} />}
          {item.place && item.mappable !== false && !done && <PlaceActions place={item.place} />}
        </CardContent>
      </Card>
    </div>
  )
}
