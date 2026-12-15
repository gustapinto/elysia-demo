import { beforeAll, beforeEach, describe, expect, test } from "bun:test"
import { sql } from "drizzle-orm"
import { UserDB } from "../../../../../src/modules/user/wire/user.db"
import { setupTestDb } from "../../../support/test-db"

// IUserRepository contract against the real Postgres implementation: same observable
// behaviour as the in-memory FakeUserRepo used by the unit tests.
let db: Awaited<ReturnType<typeof setupTestDb>>
let repo: UserDB

const ada = { name: "Ada", email: "ada@example.com" }
const grace = { name: "Grace", email: "grace@example.com" }

beforeAll(async () => {
  db = await setupTestDb()
  repo = new UserDB(db)
})

beforeEach(async () => {
  await db.execute(sql`truncate users restart identity`)
})

describe("UserDB contract (real Postgres)", () => {
  test("create generates sequential ids; findAll orders by id", async () => {
    expect(await repo.create(ada)).toEqual({ id: 1, ...ada })
    expect(await repo.create(grace)).toEqual({ id: 2, ...grace })
    expect((await repo.findAll()).map((u) => u.id)).toEqual([1, 2])
  })

  test("create returns null on a duplicated email", async () => {
    await repo.create(ada)
    expect(await repo.create({ name: "Other", email: ada.email })).toBeNull()
  })

  test("findById returns the row or null", async () => {
    await repo.create(ada)
    expect(await repo.findById(1)).toEqual({ id: 1, ...ada })
    expect(await repo.findById(99)).toBeNull()
  })

  test("update changes only the given fields; null when missing; 'conflict' on another user's email", async () => {
    await repo.create(ada)
    await repo.create(grace)
    expect(await repo.update(1, { name: "Ada L" })).toEqual({ id: 1, name: "Ada L", email: ada.email })
    expect(await repo.update(1, {})).toEqual({ id: 1, name: "Ada L", email: ada.email })
    expect(await repo.update(99, { name: "x" })).toBeNull()
    expect(await repo.update(2, { email: ada.email })).toBe("conflict")
    expect(await repo.update(2, { email: grace.email })).toEqual({ id: 2, ...grace })
  })

  test("remove is true once, then false", async () => {
    await repo.create(ada)
    expect(await repo.remove(1)).toBe(true)
    expect(await repo.remove(1)).toBe(false)
  })
})
