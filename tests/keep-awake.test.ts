import { describe, expect, it } from "vitest"
import { config } from "@/middleware"
import { cronAllowed, pingDatabase } from "@/lib/keep-awake"
import vercel from "../vercel.json"

describe("keep-awake", () => {
  it("queries the database several times", async () => {
    let calls = 0
    expect(await pingDatabase(async () => (calls++, { error: null }))).toBe(3)
    expect(calls).toBe(3)
  })
  it("counts a permission error as an answer, but not a paused project", async () => {
    expect(await pingDatabase(async () => ({ error: { code: "42501", message: "permission denied" } }))).toBe(3)
    await expect(pingDatabase(async () => ({ error: { message: "project paused" } }))).rejects.toThrow("project paused")
  })
  it("checks CRON_SECRET only when it is set", () => {
    expect(cronAllowed(null, undefined)).toBe(true)
    expect(cronAllowed("Bearer abc", "abc")).toBe(true)
    expect(cronAllowed("Bearer no", "abc")).toBe(false)
    expect(cronAllowed(null, "abc")).toBe(false)
  })
  it("only the exact cron path skips the app lock", () => {
    const gated = new RegExp(`^${config.matcher[0]}$`)
    for (const c of vercel.crons) expect(gated.test(c.path)).toBe(false)
    for (const p of ["/api/keep-awake/x", "/api/keep-awake-x", "/api/parse", "/api/rates", "/money"]) expect(gated.test(p), p).toBe(true)
  })
  it("every cron runs once a day (Vercel Hobby limit)", () => {
    for (const c of vercel.crons) expect(c.schedule).toMatch(/^\d+ \d+ \* \* \*$/)
  })
})
