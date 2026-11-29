"use client"
import { Copy } from "lucide-react"
import { toast } from "sonner"

export function CopyRef({ value, label = "Cód." }: { value: string; label?: string }) {
  return (
    <button
      type="button"
      onClick={async (e) => {
        e.stopPropagation()
        try {
          await navigator.clipboard.writeText(value)
          toast.success(`Copiado: ${value}`)
        } catch {
          toast(value)
        }
      }}
      className="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-0.5 font-mono text-xs text-secondary-foreground active:scale-95"
    >
      {label} {value} <Copy className="size-3" />
    </button>
  )
}
