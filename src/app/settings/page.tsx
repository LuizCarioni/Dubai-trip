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
import { refreshRates } from "@/lib/rates-client"
import { CURRENCIES, METHOD_LABEL, PAYMENT_METHODS, type Currency, type PaymentMethod } from "@/lib/types"

function SyncCard() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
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
          <CardDescription>
            Não configurada. Tudo fica salvo neste celular. Adicione as chaves do Supabase na Vercel para ter backup e usar um segundo celular.
          </CardDescription>
        </CardHeader>
      </Card>
    )

  const afterLogin = (who: string) => {
    setUser(who)
    setPassword("")
    syncNow()
      .then((r) => (r.skipped ? toast.error(`Não sincronizou: ${r.skipped}`) : toast.success(`Sincronizado: ${r.pushed} enviados, ${r.pulled} recebidos`)))
      .catch((e) => toast.error(`Falha ao sincronizar: ${(e as Error).message}`))
  }

  async function signIn() {
    setBusy(true)
    const { data, error } = await supabase!.auth.signInWithPassword({
      email: email.trim(),
      password,
    })
    setBusy(false)
    if (error)
      return toast.error(error.message === "Invalid login credentials" ? "E-mail ou senha errados. Primeira vez? Toque em Criar conta." : error.message)
    afterLogin(data.user?.email ?? email)
  }

  async function signUp() {
    if (password.length < 8) return toast.error("Use uma senha com pelo menos 8 caracteres")
    setBusy(true)
    const { data, error } = await supabase!.auth.signUp({
      email: email.trim(),
      password,
    })
    setBusy(false)
    if (error) return toast.error(error.message)
    if (!data.session) return toast.error('Conta criada, mas o Supabase pediu confirmação por e-mail. Desligue "Confirm email" no Supabase e toque em Entrar.')
    afterLogin(data.user?.email ?? email)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Sincronização</CardTitle>
        <CardDescription>
          {user ? `Conectado como ${user}` : "Entre com seu e-mail e uma senha. Na primeira vez, toque em Criar conta. Só os e-mails da viagem veem os dados."}
        </CardDescription>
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
            <Button
              variant="outline"
              onClick={async () => {
                await supabase!.auth.signOut()
                setUser(null)
              }}
            >
              Sair
            </Button>
          </div>
        ) : (
          <form
            className="space-y-2"
            onSubmit={(e) => {
              e.preventDefault()
              signIn()
            }}
          >
            <Input type="email" autoComplete="email" placeholder="voce@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            <Input
              type="password"
              autoComplete="current-password"
              placeholder="senha (mín. 8)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <div className="flex gap-2">
              <Button type="submit" className="flex-1" disabled={!email || !password || busy}>
                Entrar
              </Button>
              <Button type="button" variant="outline" disabled={!email || !password || busy} onClick={signUp}>
                Criar conta
              </Button>
            </div>
          </form>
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
        <Link href="/" className="rounded-md p-2 hover:bg-accent" aria-label="Voltar">
          <ArrowLeft className="size-5" />
        </Link>
        <h1 className="text-lg font-semibold">Ajustes</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Câmbio</CardTitle>
          <CardDescription>
            {s.ratesAuto === false
              ? "Manual: as cotações não se atualizam sozinhas."
              : s.ratesUpdatedAt
                ? `Automático, de hora em hora. Atualizado ${new Date(s.ratesUpdatedAt).toLocaleString("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}${s.ratesSource ? ` (${s.ratesSource})` : ""}.`
                : "Automático, de hora em hora (assim que houver internet)."}{" "}
            O AED é atrelado ao dólar. Cada gasto guarda a cotação do dia em que foi salvo.
          </CardDescription>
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
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={async () => {
                const a = Number(usdAed.replace(",", "."))
                const b = Number(usdBrl.replace(",", "."))
                if (!(a > 0 && b > 0)) return toast.error("As cotações precisam ser números positivos")
                await saveSettings({ usdAed: a, usdBrl: b, ratesAuto: false })
                toast.success("Câmbio salvo (modo manual)")
              }}
            >
              Salvar manual
            </Button>
            <Button
              variant="secondary"
              onClick={async () => {
                try {
                  await refreshRates(true)
                  toast.success("Cotação atualizada (automático)")
                } catch (e) {
                  toast.error((e as Error).message)
                }
              }}
            >
              <RefreshCw className="size-4" /> {s.ratesAuto === false ? "Voltar ao automático" : "Atualizar agora"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Padrões para novos gastos</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <Label>Moeda</Label>
            <Select value={s.defaultCurrency} onValueChange={(v) => saveSettings({ defaultCurrency: v as Currency })}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CURRENCIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label>Pago com</Label>
            <Select value={s.defaultMethod} onValueChange={(v) => saveSettings({ defaultMethod: v as PaymentMethod })}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PAYMENT_METHODS.map((m) => (
                  <SelectItem key={m} value={m}>
                    {METHOD_LABEL[m]}
                  </SelectItem>
                ))}
              </SelectContent>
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
            onSubmit={async (e) => {
              // Drop the offline copies so a locked phone doesn't still show the itinerary without internet.
              // Wait for it before posting: a plain async handler loses the race against the page navigation.
              e.preventDefault()
              const form = e.currentTarget
              try {
                await Promise.all((await caches.keys()).map((k) => caches.delete(k)))
              } catch {}
              form.submit()
            }}
          >
            <input type="hidden" name="action" value="lock" />
            <Button type="submit" variant="outline" className="w-full">
              Bloquear este aparelho
            </Button>
          </form>
        </CardContent>
      </Card>

      <SyncCard />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Dados</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Button variant="outline" className="w-full" onClick={exportCsv}>
            <Download className="size-4" /> Exportar gastos (CSV)
          </Button>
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
