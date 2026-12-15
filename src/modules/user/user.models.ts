import { z } from "zod"
import { createInsertSchema, createSelectSchema } from "drizzle-zod"
import { users } from "../../db/schema"

// Derived from the (db:pull generated) table so they never drift from the database.
// Refinements are the only manual part: validation the column types can't express.
export const userSchema = createSelectSchema(users, {
  email: (s) => s.email(),
})

// id is generated always, so drizzle-zod already leaves it out of the insert schema
export const createUserSchema = createInsertSchema(users, {
  name: (s) => s.min(1),
  email: (s) => s.email(),
})

export const updateUserSchema = createUserSchema.partial()

export const userIdParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
})

export const errorSchema = z.object({ message: z.string() })

export type User = z.infer<typeof userSchema>
export type CreateUser = z.infer<typeof createUserSchema>
export type UpdateUser = z.infer<typeof updateUserSchema>
