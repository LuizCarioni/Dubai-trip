import { AUTH_COOKIE, AUTH_MAX_AGE, safeEqual, safeNext, tokenFor } from "@/lib/auth"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

// Best-effort brute-force brake. Per server instance only (Vercel may run several), so a long passcode is the real barrier.
const WINDOW_MS = 15 * 60 * 1000
const MAX_FAILS = 5
const fails = new Map<string, { n: number; since: number }>()

function ipOf(req: Request) {
  return (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown"
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

function page(next: string, error?: string, status = 200) {
  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow"><title>Dubai 2027</title>
<link rel="manifest" href="/manifest.webmanifest"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Dubai">
<style>
:root{--bg:#fdfbf7;--card:#fff;--fg:#1f1b16;--muted:#6f655a;--border:#e8e1d6;--primary:#b7793a;--pfg:#fff;--err:#c0392b}
@media (prefers-color-scheme:dark){:root{--bg:#1c1916;--card:#252119;--fg:#f2ede6;--muted:#a89d90;--border:#3a342c;--primary:#d4a06a;--pfg:#1c1916;--err:#ff7b6b}}
*{box-sizing:border-box}body{margin:0;min-height:100dvh;display:grid;place-items:center;background:var(--bg);color:var(--fg);
font:16px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;padding:max(16px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) 16px max(16px,env(safe-area-inset-left))}
form{width:100%;max-width:340px;background:var(--card);border:1px solid var(--border);border-radius:14px;padding:24px;display:grid;gap:12px}
h1{margin:0;font-size:20px}p{margin:0;color:var(--muted);font-size:14px}
input{font-size:18px;padding:10px 12px;border:1px solid var(--border);border-radius:8px;background:var(--bg);color:var(--fg);width:100%}
button{font-size:16px;font-weight:600;padding:11px;border:0;border-radius:8px;background:var(--primary);color:var(--pfg)}
.err{color:var(--err);font-size:14px}
</style></head><body>
<form method="post" action="/unlock">
<h1>🔒 Dubai 2027</h1><p>Digite a senha do app para abrir neste aparelho.</p>
${error ? `<div class="err" role="alert">${esc(error)}</div>` : ""}
<input type="password" name="code" autocomplete="current-password" autofocus required aria-label="Senha">
<input type="hidden" name="next" value="${esc(next)}">
<button type="submit">Entrar</button>
</form></body></html>`
  return new Response(html, {
    status,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex, nofollow" },
  })
}

export async function GET(req: Request) {
  return page(safeNext(new URL(req.url).searchParams.get("next")))
}

export async function POST(req: Request) {
  const form = await req.formData().catch(() => null)
  const next = safeNext(String(form?.get("next") ?? ""))
  const secure = new URL(req.url).protocol === "https:"

  if (form?.get("action") === "lock") {
    return new Response(null, {
      status: 303,
      headers: {
        location: "/unlock",
        "set-cookie": `${AUTH_COOKIE}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax${secure ? "; Secure" : ""}`,
        // Belt and braces with the cache wipe in Ajustes. Only "cache": "storage" would also erase unsynced expenses.
        "clear-site-data": '"cache"',
      },
    })
  }

  const pass = process.env.APP_PASSCODE
  if (!pass) return page(next, "APP_PASSCODE não configurada no servidor.", 503)

  const ip = ipOf(req)
  const now = Date.now()
  const f = fails.get(ip)
  if (f && now - f.since < WINDOW_MS && f.n >= MAX_FAILS) return page(next, "Muitas tentativas. Espere 15 minutos.", 429)

  const code = String(form?.get("code") ?? "")
  const good = await tokenFor(pass)
  if (!code || !safeEqual(await tokenFor(code), good)) {
    const cur = f && now - f.since < WINDOW_MS ? f : { n: 0, since: now }
    fails.set(ip, { n: cur.n + 1, since: cur.since })
    await new Promise((r) => setTimeout(r, 1000))
    return page(next, "Senha errada.", 401)
  }
  fails.delete(ip)
  return new Response(null, {
    status: 303,
    headers: {
      location: next,
      "set-cookie": `${AUTH_COOKIE}=${good}; Path=/; Max-Age=${AUTH_MAX_AGE}; HttpOnly; SameSite=Lax${secure ? "; Secure" : ""}`,
    },
  })
}
