import { beforeEach, describe, expect, test } from "bun:test"
import {
  createUser, deleteUser, getUser, listUsers, updateUser,
} from "../../../../src/modules/user/user.services"
import { FakeUserRepo } from "./mocks/user.repo.fake"

const ada = { name: "Ada", email: "ada@example.com" }
const grace = { name: "Grace", email: "grace@example.com" }

let repo: FakeUserRepo
beforeEach(() => { repo = new FakeUserRepo() })

describe("user service layer", () => {
  test("createUser returns the created user", async () => {
    expect(await createUser(repo, ada)).toEqual({ ok: true, value: { id: 1, ...ada } })
  })

  test("createUser fails with email_taken on a duplicated email", async () => {
    await createUser(repo, ada)
    expect(await createUser(repo, { name: "Other", email: ada.email })).toEqual({ ok: false, error: "email_taken" })
  })

  test("listUsers returns every user", async () => {
    expect(await listUsers(repo)).toEqual([])
    await createUser(repo, ada)
    await createUser(repo, grace)
    expect(await listUsers(repo)).toEqual([{ id: 1, ...ada }, { id: 2, ...grace }])
  })

  test("getUser returns the user or fails with not_found", async () => {
    await createUser(repo, ada)
    expect(await getUser(repo, 1)).toEqual({ ok: true, value: { id: 1, ...ada } })
    expect(await getUser(repo, 99)).toEqual({ ok: false, error: "not_found" })
  })

  test("updateUser changes only the given fields", async () => {
    await createUser(repo, ada)
    expect(await updateUser(repo, 1, { name: "Ada L" })).toEqual({
      ok: true,
      value: { id: 1, name: "Ada L", email: ada.email },
    })
  })

  test("updateUser fails with not_found for a missing user", async () => {
    expect(await updateUser(repo, 99, { name: "x" })).toEqual({ ok: false, error: "not_found" })
  })

  test("updateUser fails with email_taken when another user owns the email, but allows keeping your own", async () => {
    await createUser(repo, ada)
    await createUser(repo, grace)
    expect(await updateUser(repo, 2, { email: ada.email })).toEqual({ ok: false, error: "email_taken" })
    expect((await updateUser(repo, 2, { email: grace.email })).ok).toBe(true)
  })

  test("deleteUser removes the user, and fails with not_found the second time", async () => {
    await createUser(repo, ada)
    expect(await deleteUser(repo, 1)).toEqual({ ok: true, value: true })
    expect(await getUser(repo, 1)).toEqual({ ok: false, error: "not_found" })
    expect(await deleteUser(repo, 1)).toEqual({ ok: false, error: "not_found" })
  })
})
