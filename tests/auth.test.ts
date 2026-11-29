import { describe, expect, it } from "vitest"
import { isAuthed, safeNext, tokenFor } from "@/lib/auth"

describe("access gate", () => {
  it("accepts only the token derived from APP_PASSCODE", async () => {
    process.env.APP_PASSCODE = "camelo-dourado-2027"
    expect(await isAuthed(await tokenFor("camelo-dourado-2027"))).toBe(true)
    expect(await isAuthed(await tokenFor("errada"))).toBe(false)
    expect(await isAuthed(undefined)).toBe(false)
    delete process.env.APP_PASSCODE
    expect(await isAuthed("x")).toBeNull()
  })
  it("blocks open redirects", () => {
    expect(safeNext("/money?x=1")).toBe("/money?x=1")
    expect(safeNext("//evil.com")).toBe("/")
    expect(safeNext("https://evil.com")).toBe("/")
    expect(safeNext("/unlock")).toBe("/")
  })
})
