import { beforeAll, beforeEach, describe, expect, test } from "bun:test"
import { Elysia } from "elysia"
import { sql } from "drizzle-orm"
import { makeUserRoutes } from "../../../../../src/modules/user/wire/user.routes"
import { UserDB } from "../../../../../src/modules/user/wire/user.db"
import { makeCaller, type Handler } from "../../../support/http"
import { setupTestDb } from "../../../support/test-db"

// wire/ is the e2e layer: real HTTP routes on top of the real Postgres repository.
// Core behaviour is already covered by the unit tests (services + models).
let app: Handler
let db: Awaited<ReturnType<typeof setupTestDb>>
const call = makeCaller(() => app)

const ada = { name: "Ada", email: "ada@example.com" }
const grace = { name: "Grace", email: "grace@example.com" }

beforeAll(async () => {
  db = await setupTestDb()
  app = new Elysia().use(makeUserRoutes(new UserDB(db)))
})

beforeEach(async () => {
  await db.execute(sql`truncate users restart identity`)
})

describe("user routes (e2e)", () => {
  test("journey: create → list → read → update → delete", async () => {
    const created = await call("POST", "/users", ada)
    expect(created.status).toBe(201)
    expect(await created.json()).toEqual({ id: 1, ...ada })

    expect(await (await call("GET", "/users")).json()).toEqual([{ id: 1, ...ada }])
    expect((await call("GET", "/users/1")).status).toBe(200)

    const updated = await call("PATCH", "/users/1", { name: "Ada Lovelace" })
    expect(await updated.json()).toEqual({ id: 1, name: "Ada Lovelace", email: ada.email })

    expect((await call("DELETE", "/users/1")).status).toBe(204)
    expect((await call("GET", "/users/1")).status).toBe(404)
    expect(await (await call("GET", "/users")).json()).toEqual([])
  })

  test("POST /users → 422 on invalid input", async () => {
    expect((await call("POST", "/users", { ...ada, name: "" })).status).toBe(422)
    expect((await call("POST", "/users", { ...ada, email: "nope" })).status).toBe(422)
    expect((await call("POST", "/users", { name: "Ada" })).status).toBe(422)
  })

  test("POST /users → 409 on a duplicated email", async () => {
    await call("POST", "/users", ada)
    const res = await call("POST", "/users", { name: "Other", email: ada.email })
    expect(res.status).toBe(409)
    expect(await res.json()).toEqual({ message: "Email already in use" })
  })

  test("GET /users → 200 listed by id", async () => {
    expect(await (await call("GET", "/users")).json()).toEqual([])
    await call("POST", "/users", ada)
    await call("POST", "/users", grace)
    const ids = (await (await call("GET", "/users")).json() as any[]).map((u) => u.id)
    expect(ids).toEqual([1, 2])
  })

  test("GET /users/:id → 404 when missing, 422 on a bad id", async () => {
    const missing = await call("GET", "/users/99")
    expect(missing.status).toBe(404)
    expect(await missing.json()).toEqual({ message: "User not found" })
    expect((await call("GET", "/users/abc")).status).toBe(422)
  })

  test("PATCH /users/:id → partial update; empty body is a no-op", async () => {
    await call("POST", "/users", ada)
    const res = await call("PATCH", "/users/1", { name: "Ada L" })
    expect(await res.json()).toEqual({ id: 1, name: "Ada L", email: ada.email })
    expect(await (await call("PATCH", "/users/1", {})).json()).toEqual({ id: 1, name: "Ada L", email: ada.email })
  })

  test("PATCH /users/:id → 404 when missing, 409 on another user's email, 422 on a bad email", async () => {
    await call("POST", "/users", ada)
    await call("POST", "/users", grace)
    expect((await call("PATCH", "/users/99", { name: "x" })).status).toBe(404)
    expect((await call("PATCH", "/users/2", { email: ada.email })).status).toBe(409)
    expect((await call("PATCH", "/users/2", { email: "nope" })).status).toBe(422)
    expect((await call("PATCH", "/users/2", { email: grace.email })).status).toBe(200) // own email is fine
  })

  test("DELETE /users/:id → 204 with an empty body, then 404", async () => {
    await call("POST", "/users", ada)
    const res = await call("DELETE", "/users/1")
    expect(res.status).toBe(204)
    expect(await res.text()).toBe("")
    expect((await call("DELETE", "/users/1")).status).toBe(404)
  })
})
