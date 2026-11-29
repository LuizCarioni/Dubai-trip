"use client"
import { useEffect, useState } from "react"
import { ArrowLeft, Download, RefreshCw } from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { db, ensureSeeded, saveSettings } from "@/lib/db"
import { useSettings } from "@/lib/hooks"
import { toCsv } from "@/lib/money"
import { supabase } from "@/lib/supabase"
import { syncNow } from "@/lib/sync"
import { CURRENCIES, METHOD_LABEL, PAYMENT_METHODS, type Currency, type PaymentMethod } from "@/lib/types"

function SyncCard() {
  const [email, setEmail] = useState("")
  const [code, setCode] = useState("")
  const [sent, setSent] = useState(false)
  const [user, setUser] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    supabase?.auth.getSession().then(({ data }) => setUser(data.session?.user.email ?? null))
  }, [])
  if (!supabase)
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Sincronização</CardTitle>
          <CardDescription>Não configurada. Tudo fica salvo neste celular. Adicione as chaves do Supabase na Vercel para ter backup e usar um segundo celular.</CardDescription>
        </CardHeader>
      </Card>
    )
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Sincronização</CardTitle>
        <CardDescription>{user ? `Conectado como ${user}` : "Entre com um código enviado para o seu e-mail."}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        {user ? (
          <div className="flex gap-2">
            <Button
              className="flex-1"
              disabled={busy}
              onClick={async () => {
                setBusy(true)
                try {
                  const r = await syncNow()
                  toast.success(r.skipped ? `Não sincronizou: ${r.skipped}` : `Sincronizado: ${r.pushed} enviados, ${r.pulled} recebidos`)
                } catch (e) {
                  toast.error(`Falha ao sincronizar: ${(e as Error).message}`)
                } finally {
                  setBusy(false)
                }
              }}
            >
              <RefreshCw className={busy ? "size-4 animate-spin" : "size-4"} /> Sincronizar agora
            </Button>
            <Button variant="outline" onClick={async () => { await supabase!.auth.signOut(); setUser(null) }}>Sair</Button>
          </div>
        ) : !sent ? (
          <div className="flex gap-2">
            <Input type="email" placeholder="voce@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            <Button
              disabled={!email || busy}
              onClick={async () => {
                setBusy(true)
                const { error } = await supabase!.auth.signInWithOtp({ email, options: { shouldCreateUser: true } })
                setBusy(false)
                if (error) toast.error(error.message)
                else setSent(true)
              }}
            >
              Enviar código
            </Button>
          </div>
        ) : (
          <div className="flex gap-2">
            <Input inputMode="numeric" autoComplete="one-time-code" placeholder="código de 6 dígitos" value={code} onChange={(e) => setCode(e.target.value)} />
            <Button
              disabled={code.length < 6 || busy}
              onClick={async () => {
                setBusy(true)
                const { data, error } = await supabase!.auth.verifyOtp({ email, token: code, type: "email" })
                setBusy(false)
                if (error) return toast.error(error.message)
                setUser(data.user?.email ?? email)
                syncNow().then((r) => toast.success(`Sincronizado: ${r.pushed} enviados, ${r.pulled} recebidos`)).catch((e) => toast.error(String(e)))
              }}
            >
              Confirmar
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default function SettingsPage() {
  const s = useSettings()
  const [usdAed, setUsdAed] = useState("")
  const [usdBrl, setUsdBrl] = useState("")
  useEffect(() => {
    setUsdAed(String(s.usdAed))
    setUsdBrl(String(s.usdBrl))
  }, [s.usdAed, s.usdBrl])

  async function exportCsv() {
    const all = await db.expenses.toArray()
    const blob = new Blob([toCsv(all, s)], { type: "text/csv" })
    const file = new File([blob], "dubai-expenses.csv", { type: "text/csv" })
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: "Gastos Dubai" }).catch(() => {})
    } else {
      const a = document.createElement("a")
      a.href = URL.createObjectURL(blob)
      a.download = "dubai-expenses.csv"
      a.click()
    }
  }

  return (
    <main className="mx-auto max-w-lg space-y-4 px-4 py-4 pt-safe">
      <div className="flex items-center gap-2">
        <Link href="/" className="rounded-md p-2 hover:bg-accent" aria-label="Voltar"><ArrowLeft className="size-5" /></Link>
        <h1 className="text-lg font-semibold">Ajustes</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Câmbio</CardTitle>
          <CardDescription>O AED é atrelado ao dólar (3,6725). Atualize o real antes da viagem.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label htmlFor="aed">1 USD em AED</Label>
              <Input id="aed" inputMode="decimal" value={usdAed} onChange={(e) => setUsdAed(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="brl">1 USD em BRL</Label>
              <Input id="brl" inputMode="decimal" value={usdBrl} onChange={(e) => setUsdBrl(e.target.value)} />
            </div>
          </div>
          <Button
            variant="outline"
            onClick={async () => {
              const a = Number(usdAed.replace(",", "."))
              const b = Number(usdBrl.replace(",", "."))
              if (!(a > 0 && b > 0)) return toast.error("As cotações precisam ser números positivos")
              await saveSettings({ usdAed: a, usdBrl: b })
              toast.success("Câmbio salvo")
            }}
          >
            Salvar câmbio
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Padrões para novos gastos</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <Label>Moeda</Label>
            <Select value={s.defaultCurrency} onValueChange={(v) => saveSettings({ defaultCurrency: v as Currency })}>
              <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>{CURRENCIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label>Pago com</Label>
            <Select value={s.defaultMethod} onValueChange={(v) => saveSettings({ defaultMethod: v as PaymentMethod })}>
              <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>{PAYMENT_METHODS.map((m) => <SelectItem key={m} value={m}>{METHOD_LABEL[m]}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Acesso</CardTitle>
          <CardDescription>
            O app só abre com a senha (APP_PASSCODE na Vercel). Para deslogar todos os aparelhos, troque a senha na Vercel e faça um novo deploy.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            method="post"
            action="/unlock"
            onSubmit={async () => {
              // Drop the offline copies so a locked phone doesn't still show the itinerary without internet.
              try { await Promise.all((await caches.keys()).map((k) => caches.delete(k))) } catch {}
            }}
          >
            <input type="hidden" name="action" value="lock" />
            <Button type="submit" variant="outline" className="w-full">Bloquear este aparelho</Button>
          </form>
        </CardContent>
      </Card>

      <SyncCard />

      <Card>
        <CardHeader><CardTitle className="text-base">Dados</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          <Button variant="outline" className="w-full" onClick={exportCsv}><Download className="size-4" /> Exportar gastos (CSV)</Button>
          <Button
            variant="ghost"
            className="w-full text-destructive"
            onClick={async () => {
              if (!window.confirm("Apagar todos os gastos, marcações e rascunhos deste celular e recomeçar com os dados da viagem?")) return
              await Promise.all([db.expenses.clear(), db.state.clear(), db.drafts.clear(), db.blobs.clear(), db.meta.clear()])
              await ensureSeeded()
              toast("Dados do celular apagados")
            }}
          >
            Apagar os dados deste celular
          </Button>
        </CardContent>
      </Card>
      <p className="text-center text-xs text-muted-foreground">Dubai 2027 · os dados ficam neste celular, a menos que a sincronização esteja ligada</p>
    </main>
  )
}
