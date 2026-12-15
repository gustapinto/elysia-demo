import { beforeAll, describe, expect, test } from "bun:test"
import { Elysia } from "elysia"
import { makeDb } from "../../../../../src/db"
import { HealthDB } from "../../../../../src/modules/health/wire/health.db"
import { makeHealthRoutes } from "../../../../../src/modules/health/wire/health.routes"
import { setupTestDb } from "../../../support/test-db"

let db: Awaited<ReturnType<typeof setupTestDb>>
beforeAll(async () => { db = await setupTestDb() })

const getHealth = (database: ReturnType<typeof makeDb>) =>
  new Elysia().use(makeHealthRoutes(new HealthDB(database)))
    .handle(new Request("http://localhost/health"))

describe("health routes (e2e)", () => {
  test("GET /health reports the real database state", async () => {
    const up = await getHealth(db)
    expect(up.status).toBe(200)
    expect(await up.json()).toEqual({ healthy: "yes", db: { healthy: "yes" } })

    const down = await getHealth(makeDb("postgres://nobody:nobody@127.0.0.1:1/none"))
    expect(await down.json()).toEqual({ healthy: "yes", db: { healthy: "no" } })
  })
})
