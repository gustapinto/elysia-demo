import { describe, expect, test } from "bun:test"
import { makeDb } from "../../../../../src/db"
import { HealthDB } from "../../../../../src/modules/health/wire/health.db"
import { db } from "../../../support/test-db"

describe("HealthDB contract (real Postgres)", () => {
  test("ping is true when the database is reachable", async () => {
    expect(await new HealthDB(db).ping()).toBe(true)
  })

  test("ping is false, and never throws, when it is unreachable", async () => {
    const unreachable = makeDb("postgres://nobody:nobody@127.0.0.1:1/none")
    expect(await new HealthDB(unreachable).ping()).toBe(false)
  })
})
