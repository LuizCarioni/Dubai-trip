import { NextResponse, type NextRequest } from "next/server"
import { AUTH_COOKIE, isAuthed } from "@/lib/auth"

// Everything (pages, JS chunks with the itinerary, RSC payloads, /api) needs the unlock cookie.
// Only the unlock screen, the non-sensitive PWA shell files and the keep-awake cron (returns no data) are public.
export async function middleware(req: NextRequest) {
  const ok = await isAuthed(req.cookies.get(AUTH_COOKIE)?.value)
  if (ok) return NextResponse.next()

  if (ok === null) {
    if (process.env.NODE_ENV !== "production") return NextResponse.next() // local dev without a passcode
    return new NextResponse("APP_PASSCODE não configurada no servidor.", { status: 503, headers: { "x-robots-tag": "noindex, nofollow" } })
  }

  const { pathname, search } = req.nextUrl
  const wantsHtml = req.method === "GET" && (req.headers.get("accept") ?? "").includes("text/html") && !req.headers.has("rsc")
  if (wantsHtml) {
    const url = req.nextUrl.clone()
    url.pathname = "/unlock"
    url.search = `?next=${encodeURIComponent(pathname + search)}`
    return NextResponse.redirect(url)
  }
  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "App bloqueado. Abra o app e digite a senha." }, { status: 401 })
  }
  return new NextResponse("Unauthorized", { status: 401 })
}

export const config = {
  // Exact names only (note the `$`): a bare prefix like `unlock` would also leave `/unlock-anything` ungated.
  matcher: ["/((?!(?:unlock|manifest\\.webmanifest|icon-192\\.png|icon-512\\.png|apple-touch-icon\\.png|icon\\.png|favicon\\.ico|robots\\.txt|sw\\.js|api/keep-awake)$).*)"],
}
