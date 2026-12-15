import { describe, expect, test } from "bun:test"
import { fail, ok } from "../../../../src/lib/result/result.logic"
import type { Result } from "../../../../src/lib/result/result.models"

describe("result logic", () => {
  test("ok wraps a value as a successful result", () => {
    expect(ok(42)).toEqual({ ok: true, value: 42 })
  })

  test("ok keeps falsy values as values", () => {
    expect(ok(0)).toEqual({ ok: true, value: 0 })
    expect(ok("")).toEqual({ ok: true, value: "" })
    expect(ok(null)).toEqual({ ok: true, value: null })
    expect(ok(undefined)).toEqual({ ok: true, value: undefined })
  })

  test("ok keeps the same object reference", () => {
    const value = { id: 1 }
    expect(ok(value).value).toBe(value)
  })

  test("fail wraps an error as a failed result", () => {
    expect(fail("not_found")).toEqual({ ok: false, error: "not_found" })
  })

  test("ok and fail results are discriminated by the ok flag", () => {
    const find = (found: boolean): Result<number, "not_found"> => found ? ok(1) : fail("not_found")

    const hit = find(true)
    const miss = find(false)

    // narrowing through `ok` gives access to value / error without casts
    expect(hit.ok && hit.value).toBe(1)
    expect(!miss.ok && miss.error).toBe("not_found")
  })

  test("results are plain serialisable data", () => {
    expect(JSON.parse(JSON.stringify(ok({ a: 1 })))).toEqual({ ok: true, value: { a: 1 } })
    expect(JSON.parse(JSON.stringify(fail("boom")))).toEqual({ ok: false, error: "boom" })
  })
})
