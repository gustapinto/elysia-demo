import { Elysia } from "elysia"
import { z } from "zod"
import {
  createUserSchema, errorSchema, updateUserSchema, userIdParamsSchema, userSchema,
} from "../user.models"
import {
  createUser, deleteUser, getUser, IUserRepository, listUsers, updateUser,
} from "../user.services"

const tags = ["Users"]
const notFound = { message: "User not found" }
const emailTaken = { message: "Email already in use" }

export const makeUserRoutes = (repo: IUserRepository) => new Elysia({ prefix: "/users" })
  .post("/", async ({ body, status }) => {
    const result = await createUser(repo, body)
    return result.ok ? status(201, result.value) : status(409, emailTaken)
  }, {
    body: createUserSchema,
    response: { 201: userSchema, 409: errorSchema },
    detail: { tags, summary: "Create a user" },
  })
  .get("/", () => listUsers(repo), {
    response: { 200: z.array(userSchema) },
    detail: { tags, summary: "List users" },
  })
  .get("/:id", async ({ params, status }) => {
    const result = await getUser(repo, params.id)
    return result.ok ? result.value : status(404, notFound)
  }, {
    params: userIdParamsSchema,
    response: { 200: userSchema, 404: errorSchema },
    detail: { tags, summary: "Get a user by id" },
  })
  .patch("/:id", async ({ params, body, status }) => {
    const result = await updateUser(repo, params.id, body)
    if (result.ok) return result.value
    return result.error === "not_found" ? status(404, notFound) : status(409, emailTaken)
  }, {
    params: userIdParamsSchema,
    body: updateUserSchema,
    response: { 200: userSchema, 404: errorSchema, 409: errorSchema },
    detail: { tags, summary: "Update a user (partial)" },
  })
  .delete("/:id", async ({ params, status }) => {
    const result = await deleteUser(repo, params.id)
    return result.ok ? status(204, undefined) : status(404, notFound)
  }, {
    params: userIdParamsSchema,
    response: { 204: z.undefined(), 404: errorSchema },
    detail: { tags, summary: "Delete a user" },
  })
