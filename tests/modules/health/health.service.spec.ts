import { describe, expect, test } from "bun:test";
import { MockHealthDb } from "./mocks/health.db.mock";
import { checkHealth } from "../../../src/modules/health/health.services";

describe("health service layer tests", () => {
  test("checkHealth returns correct $.db.healthy on falsy ping", () => {
    const mockedDb = new MockHealthDb(false) // Using dependency inversion to test

    expect(checkHealth(mockedDb)).toMatchObject({
      healthy: 'yes',
      db: {
        healthy: 'no'
      }
    })
  })

  test("checkHealth returns correct $.db.healthy on truthy ping", () => {
    const mockedDb = new MockHealthDb(true)

    expect(checkHealth(mockedDb)).toMatchObject({
      healthy: 'yes',
      db: {
        healthy: 'yes'
      }
    })
  })
})
