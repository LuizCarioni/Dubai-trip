"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { CalendarDays, Heart, Languages, Ticket, Wallet } from "lucide-react"
import { cn } from "@/lib/utils"

const TABS = [
  { href: "/", label: "Hoje", icon: CalendarDays },
  { href: "/money", label: "Gastos", icon: Wallet },
  { href: "/wishlist", label: "Desejos", icon: Heart },
  { href: "/bookings", label: "Reservas", icon: Ticket },
  { href: "/phrases", label: "Frases", icon: Languages },
]

export function BottomNav() {
  const path = usePathname()
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 backdrop-blur pb-safe">
      <ul className="mx-auto grid max-w-lg grid-cols-5">
        {TABS.map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? path === "/" : path.startsWith(href)
          return (
            <li key={href}>
              <Link
                href={href}
                className={cn(
                  "flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium",
                  active ? "text-primary" : "text-muted-foreground",
                )}
              >
                <Icon className="size-5" strokeWidth={active ? 2.4 : 1.8} />
                {label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
