import type { CreateUser, UpdateUser, User } from "../../../../../src/modules/user/user.models"
import type { IUserRepository } from "../../../../../src/modules/user/user.services"

// In-memory IUserRepository with the same observable behaviour as the Postgres one:
// generated ids, unique emails, partial updates.
export class FakeUserRepo implements IUserRepository {
  private rows: User[] = []
  private nextId = 1

  private emailTaken(email: string, exceptId?: number) {
    return this.rows.some((u) => u.email === email && u.id !== exceptId)
  }

  async create(input: CreateUser): Promise<User | null> {
    if (this.emailTaken(input.email)) return null
    const user = { id: this.nextId++, ...input }
    this.rows.push(user)
    return user
  }

  async findAll(): Promise<User[]> {
    return [...this.rows]
  }

  async findById(id: number): Promise<User | null> {
    return this.rows.find((u) => u.id === id) ?? null
  }

  async update(id: number, input: UpdateUser): Promise<User | null | "conflict"> {
    const user = this.rows.find((u) => u.id === id)
    if (!user) return null
    if (input.email !== undefined && this.emailTaken(input.email, id)) return "conflict"
    Object.assign(user, input)
    return { ...user }
  }

  async remove(id: number): Promise<boolean> {
    const before = this.rows.length
    this.rows = this.rows.filter((u) => u.id !== id)
    return this.rows.length < before
  }
}
