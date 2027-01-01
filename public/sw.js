// Offline cache for the Dubai trip app (R1.3).
// Pages: network first, cached copy when offline. Static assets: cache first.
const VERSION = "v3"
const CACHE = `dubai-${VERSION}`
const PAGES = ["/", "/money", "/wishlist", "/bookings", "/phrases", "/settings"]

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE)
      await cache.addAll(["/manifest.webmanifest", "/icon-192.png", "/apple-touch-icon.png"])
      // Fetch every page and the JS/CSS it references, so all tabs work offline after one visit.
      for (const page of PAGES) {
        try {
          const res = await fetch(page, { cache: "no-store" })
          if (!res.ok || res.redirected) continue
          await cache.put(page, res.clone())
          const html = await res.text()
          const assets = [...html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+)"/g)].map((m) => m[1])
          await Promise.all(assets.map((a) => cache.add(a).catch(() => {})))
        } catch {}
      }
      await self.skipWaiting()
    })(),
  )
})

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(keys.filter((k) => k.startsWith("dubai-") && k !== CACHE).map((k) => caches.delete(k)))
      await self.clients.claim()
    })(),
  )
})

self.addEventListener("fetch", (event) => {
  const req = event.request
  const url = new URL(req.url)
  if (req.method !== "GET" || url.origin !== self.location.origin || url.pathname.startsWith("/api/") || url.pathname.startsWith("/unlock")) return

  if (url.pathname.startsWith("/_next/static/") || /\.(png|ico|webmanifest|woff2?)$/.test(url.pathname)) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok && !res.redirected) {
              const copy = res.clone() // must happen before the page reads the body, or the save fails
              event.waitUntil(caches.open(CACHE).then((c) => c.put(req, copy)))
            }
            return res
          }),
      ),
    )
    return
  }

  // Pages and RSC payloads: network first, fall back to cache.
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE)
      try {
        const res = await fetch(req)
        // Never cache the lock screen or a redirect to it under an app URL.
        if (res.ok && !res.redirected && req.mode === "navigate") cache.put(url.pathname, res.clone())
        else if (res.ok && !res.redirected) cache.put(req, res.clone())
        return res
      } catch {
        return (
          (await cache.match(req)) ||
          (await cache.match(url.pathname)) ||
          (req.mode === "navigate" ? await cache.match("/") : undefined) ||
          new Response("Offline", { status: 503 })
        )
      }
    })(),
  )
})
