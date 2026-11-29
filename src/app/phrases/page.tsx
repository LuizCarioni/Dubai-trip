"use client"
import { useEffect, useState } from "react"
import { Maximize2, Star, Volume2 } from "lucide-react"
import { toast } from "sonner"
import { AppHeader } from "@/components/app-header"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PHRASE_CATEGORIES, PHRASE_CATEGORY_LABEL, PHRASES, type Phrase } from "@/data/phrases"
import { setState } from "@/lib/db"
import { useStateMap } from "@/lib/hooks"
import { cn } from "@/lib/utils"

function useArabicVoice() {
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null>(null)
  useEffect(() => {
    if (typeof speechSynthesis === "undefined") return
    const pick = () => {
      const vs = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith("ar"))
      setVoice(vs.find((v) => /ae|sa/i.test(v.lang)) ?? vs[0] ?? null)
    }
    pick()
    speechSynthesis.addEventListener("voiceschanged", pick)
    return () => speechSynthesis.removeEventListener("voiceschanged", pick)
  }, [])
  return voice
}

export default function PhrasesPage() {
  const [cat, setCat] = useState<string>("Favourites")
  const [show, setShow] = useState<Phrase>()
  const favs = useStateMap("fav:")
  const voice = useArabicVoice()
  const hasFavs = Object.values(favs).some((v) => v === "1")
  const tab = cat === "Favourites" && !hasFavs ? "Basics" : cat
  const list = tab === "Favourites" ? PHRASES.filter((p) => favs[p.id] === "1") : PHRASES.filter((p) => p.category === tab)

  function speak(p: Phrase) {
    if (typeof speechSynthesis === "undefined") return toast.error("Este navegador não fala")
    speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(p.ar.replace(/ \/ /g, "، "))
    u.lang = voice?.lang ?? "ar-SA"
    if (voice) u.voice = voice
    u.rate = 0.85
    speechSynthesis.speak(u)
    if (!voice) toast("Nenhuma voz em árabe. Baixe em Ajustes > Acessibilidade > Conteúdo Falado > Vozes > Árabe")
  }

  return (
    <>
      <AppHeader title="Frases" />
      <main className="mx-auto max-w-lg space-y-4 px-4 py-4">
        <Tabs value={tab} onValueChange={setCat}>
          <TabsList className="flex w-full justify-start overflow-x-auto [scrollbar-width:none]">
            {hasFavs && <TabsTrigger value="Favourites"><Star className="size-3.5" /></TabsTrigger>}
            {PHRASE_CATEGORIES.map((c) => <TabsTrigger key={c} value={c}>{PHRASE_CATEGORY_LABEL[c]}</TabsTrigger>)}
          </TabsList>
        </Tabs>
        <div className="space-y-2">
          {list.map((p) => {
            const fav = favs[p.id] === "1"
            return (
              <Card key={p.id} className="gap-0 py-3">
                <CardContent className="flex items-center gap-2 px-3">
                  <button className="min-w-0 flex-1 text-left" onClick={() => speak(p)}>
                    <p className="text-sm text-muted-foreground">{p.pt}</p>
                    <p dir="rtl" lang="ar" className="text-right text-2xl leading-relaxed">{p.ar}</p>
                    <p className="text-sm italic">{p.tr}</p>
                  </button>
                  <div className="flex flex-col gap-1">
                    <button aria-label="Ouvir" onClick={() => speak(p)} className="rounded-full bg-primary p-2 text-primary-foreground"><Volume2 className="size-4" /></button>
                    <button aria-label="Mostrar grande" onClick={() => setShow(p)} className="rounded-full p-2 text-muted-foreground hover:bg-accent"><Maximize2 className="size-4" /></button>
                    <button aria-label={fav ? "Tirar dos favoritos" : "Favoritar"} onClick={() => setState(`fav:${p.id}`, fav ? "0" : "1")} className="rounded-full p-2 text-muted-foreground hover:bg-accent">
                      <Star className={cn("size-4", fav && "fill-primary text-primary")} />
                    </button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </main>
      <Dialog open={!!show} onOpenChange={(o) => !o && setShow(undefined)}>
        <DialogContent className="flex min-h-[60dvh] flex-col items-center justify-center gap-6 text-center" onClick={() => show && speak(show)}>
          <DialogTitle className="text-base font-normal text-muted-foreground">{show?.pt}</DialogTitle>
          <p dir="rtl" lang="ar" className="text-5xl leading-snug">{show?.ar}</p>
          <p className="text-xl italic">{show?.tr}</p>
          <p className="text-xs text-muted-foreground">Toque para ouvir</p>
        </DialogContent>
      </Dialog>
    </>
  )
}
