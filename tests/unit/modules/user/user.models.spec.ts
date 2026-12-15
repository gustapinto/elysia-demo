import { describe, expect, test } from "bun:test"
import {
  createUserSchema, updateUserSchema, userIdParamsSchema, userSchema,
} from "../../../../src/modules/user/user.models"

describe("user models", () => {
  test("createUserSchema accepts name + email and has no id", () => {
    expect(createUserSchema.safeParse({ name: "Ada", email: "ada@example.com" }).success).toBe(true)
    expect(Object.keys(createUserSchema.shape)).toEqual(["name", "email"])
  })

  test("createUserSchema rejects an empty name, a bad email and missing fields", () => {
    expect(createUserSchema.safeParse({ name: "", email: "ada@example.com" }).success).toBe(false)
    expect(createUserSchema.safeParse({ name: "Ada", email: "nope" }).success).toBe(false)
    expect(createUserSchema.safeParse({ name: "Ada" }).success).toBe(false)
  })

  test("updateUserSchema makes every field optional but still validates them", () => {
    expect(updateUserSchema.safeParse({}).success).toBe(true)
    expect(updateUserSchema.safeParse({ name: "Ada" }).success).toBe(true)
    expect(updateUserSchema.safeParse({ email: "nope" }).success).toBe(false)
  })

  test("userSchema describes a stored row", () => {
    expect(userSchema.safeParse({ id: 1, name: "Ada", email: "ada@example.com" }).success).toBe(true)
    expect(userSchema.safeParse({ name: "Ada", email: "ada@example.com" }).success).toBe(false)
  })

  test("userIdParamsSchema coerces numeric strings and rejects everything else", () => {
    expect(userIdParamsSchema.parse({ id: "7" })).toEqual({ id: 7 })
    for (const id of ["abc", "0", "-1", "1.5"]) {
      expect(userIdParamsSchema.safeParse({ id }).success).toBe(false)
    }
  })
})
