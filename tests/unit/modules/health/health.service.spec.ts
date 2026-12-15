import { describe, expect, test } from "bun:test";
import { FakeHealthRepo } from "./mocks/health.repo.fake";
import { checkHealth } from "../../../../src/modules/health/health.services";

describe("health service layer tests", () => {
  test("checkHealth returns correct $.db.healthy on falsy ping", async () => {
    const repo = new FakeHealthRepo(false)

    expect(await checkHealth(repo)).toMatchObject({
      healthy: 'yes',
      db: {
        healthy: 'no'
      }
    })
  })

  test("checkHealth returns correct $.db.healthy on truthy ping", async () => {
    const repo = new FakeHealthRepo(true)

    expect(await checkHealth(repo)).toMatchObject({
      healthy: 'yes',
      db: {
        healthy: 'yes'
      }
    })
  })
})
