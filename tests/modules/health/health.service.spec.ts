import { describe, expect, test } from "bun:test";
import { MockHealthDb } from "./mocks/health.db.mock";
import { checkHealth } from "../../../src/modules/health/health.services";

describe("health service layer tests", async () => {
  test("checkHealth returns correct $.db.healthy on falsy ping", async () => {
    const mockedDb = new MockHealthDb(false) // Using dependency inversion to test

    expect(await checkHealth(mockedDb)).toMatchObject({
      healthy: 'yes',
      db: {
        healthy: 'no'
      }
    })
  })

  test("checkHealth returns correct $.db.healthy on truthy ping", async () => {
    const mockedDb = new MockHealthDb(true)

    expect(await checkHealth(mockedDb)).toMatchObject({
      healthy: 'yes',
      db: {
        healthy: 'yes'
      }
    })
  })
})
