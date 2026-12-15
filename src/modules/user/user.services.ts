import { fail, ok } from "../../lib/result/result.logic"
import type { Result } from "../../lib/result/result.models"
import { CreateUser, UpdateUser, User } from "./user.models"

export interface IUserRepository { // Consumer side interface
  create: (input: CreateUser) => Promise<User | null> // null: email already taken
  findAll: () => Promise<User[]>
  findById: (id: number) => Promise<User | null>
  update: (id: number, input: UpdateUser) => Promise<User | null | "conflict">
  remove: (id: number) => Promise<boolean>
}

export type UserError = "not_found" | "email_taken"
type UserResult<T> = Result<T, UserError>

export const createUser = async (repo: IUserRepository, input: CreateUser): Promise<UserResult<User>> => {
  const user = await repo.create(input)
  return user ? ok(user) : fail("email_taken")
}

export const listUsers = (repo: IUserRepository): Promise<User[]> => repo.findAll()

export const getUser = async (repo: IUserRepository, id: number): Promise<UserResult<User>> => {
  const user = await repo.findById(id)
  return user ? ok(user) : fail("not_found")
}

export const updateUser = async (repo: IUserRepository, id: number, input: UpdateUser): Promise<UserResult<User>> => {
  const user = await repo.update(id, input)
  if (user === "conflict") return fail("email_taken")
  return user ? ok(user) : fail("not_found")
}

export const deleteUser = async (repo: IUserRepository, id: number): Promise<UserResult<true>> =>
  (await repo.remove(id)) ? ok(true) : fail("not_found")
