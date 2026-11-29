"use client"
import { supabaseConfigured } from "@/lib/supabase"
import Link from "next/link"
import { CloudOff, Settings } from "lucide-react"
import { useLiveQuery } from "dexie-react-hooks"
import { db } from "@/lib/db"
import { useOnline } from "@/lib/hooks"
import { Badge } from "@/components/ui/badge"

export function AppHeader({ title, children }: { title: string; children?: React.ReactNode }) {
  const online = useOnline()
  const unsynced = useLiveQuery(() => db.expenses.where("dirty").equals(1).count(), []) ?? 0
  return (
    <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur pt-safe">
      <div className="mx-auto flex h-14 max-w-lg items-center gap-2 px-4">
        <h1 className="text-lg font-semibold tracking-tight">{title}</h1>
        {!online && (
          <Badge variant="secondary" className="gap-1">
            <CloudOff className="size-3" /> Sem sinal
          </Badge>
        )}
        {unsynced > 0 && supabaseConfigured && (
          <Badge variant="outline" className="text-[10px]">{unsynced} não sincronizado(s)</Badge>
        )}
        <div className="ml-auto flex items-center gap-1">
          {children}
          <Link href="/settings" aria-label="Ajustes" className="rounded-md p-2 text-muted-foreground hover:bg-accent">
            <Settings className="size-5" />
          </Link>
        </div>
      </div>
    </header>
  )
}
