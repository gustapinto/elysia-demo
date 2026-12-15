import { eq } from "drizzle-orm"
import type { Db } from "../../../db"
import { users } from "../../../db/schema"
import type { CreateUser, UpdateUser, User } from "../user.models"
import type { IUserRepository } from "../user.services"

const UNIQUE_VIOLATION = "23505"

// Drizzle wraps driver errors (DrizzleQueryError.cause), so walk the cause chain.
const isUniqueViolation = (err: unknown): boolean => {
  for (let e: any = err; e; e = e.cause) {
    if (e.errno === UNIQUE_VIOLATION || e.code === UNIQUE_VIOLATION) return true
  }
  return false
}

export class UserDB implements IUserRepository {
  constructor(private readonly db: Db) {}

  async create(input: CreateUser): Promise<User | null> {
    try {
      const [row] = await this.db.insert(users).values(input).returning()
      return row ?? null
    } catch (err) {
      if (isUniqueViolation(err)) return null
      throw err
    }
  }

  findAll(): Promise<User[]> {
    return this.db.select().from(users).orderBy(users.id)
  }

  async findById(id: number): Promise<User | null> {
    const [row] = await this.db.select().from(users).where(eq(users.id, id))
    return row ?? null
  }

  async update(id: number, input: UpdateUser): Promise<User | null | "conflict"> {
    if (Object.keys(input).length === 0) return this.findById(id) // nothing to change
    try {
      const [row] = await this.db.update(users).set(input).where(eq(users.id, id)).returning()
      return row ?? null
    } catch (err) {
      if (isUniqueViolation(err)) return "conflict"
      throw err
    }
  }

  async remove(id: number): Promise<boolean> {
    const rows = await this.db.delete(users).where(eq(users.id, id)).returning({ id: users.id })
    return rows.length > 0
  }
}
