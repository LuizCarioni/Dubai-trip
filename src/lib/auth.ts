// Access gate shared by middleware (Edge) and route handlers (Node). Web Crypto only.
// The cookie holds HMAC(APP_PASSCODE, "dubai-trip:v1"), so changing APP_PASSCODE on Vercel logs out every device.
export const AUTH_COOKIE = "dt_auth"
export const AUTH_MAX_AGE = 60 * 60 * 24 * 180 // 180 days, covers the whole trip

export async function tokenFor(secret: string): Promise<string> {
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"])
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode("dubai-trip:v1"))
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, "0")).join("")
}

export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

/** true = allowed, false = locked, null = gate not configured (no APP_PASSCODE). */
export async function isAuthed(cookieValue: string | undefined): Promise<boolean | null> {
  const pass = process.env.APP_PASSCODE
  if (!pass) return null
  if (!cookieValue) return false
  return safeEqual(cookieValue, await tokenFor(pass))
}

/** Only same-site relative paths, to avoid open redirects. */
export function safeNext(next: string | null | undefined): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/unlock")) return "/"
  return next
}
