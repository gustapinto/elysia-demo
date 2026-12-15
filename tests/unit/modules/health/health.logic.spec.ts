import { describe, expect, test } from "bun:test";
import { buildHealth, buildStatus } from "../../../../src/modules/health/health.logic";

describe("health logic layer tests", () => {
  test("buildStatus must return yes when truthy", () => {
    expect(buildStatus(true)).toBe("yes")
  })

  test("buildStatus must return no when falsy", () => {
    expect(buildStatus(false)).toBe("no")
  })

  test("buildHealth builds with correct status", () => {
    expect(buildHealth(false, false)).toMatchObject({
      healthy: 'no',
      db: {
        healthy: 'no'
      }
    })
    expect(buildHealth(true, false)).toMatchObject({
      healthy: 'yes',
      db: {
        healthy: 'no'
      }
    })
    expect(buildHealth(true, true)).toMatchObject({
      healthy: 'yes',
      db: {
        healthy: 'yes'
      }
    })
  })
})
