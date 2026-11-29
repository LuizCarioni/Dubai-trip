"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { CalendarDays, Heart, Languages, Ticket, Wallet } from "lucide-react"
import { cn } from "@/lib/utils"

const TABS = [
  { href: "/", label: "Today", icon: CalendarDays },
  { href: "/money", label: "Money", icon: Wallet },
  { href: "/wishlist", label: "Wishlist", icon: Heart },
  { href: "/bookings", label: "Bookings", icon: Ticket },
  { href: "/phrases", label: "Phrases", icon: Languages },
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
