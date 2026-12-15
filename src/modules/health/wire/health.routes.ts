import { Elysia } from "elysia"
import { healthSchema } from "../health.models"
import { checkHealth, IHealthRepository } from "../health.services"

export const makeHealthRoutes = (repo: IHealthRepository) => new Elysia({ prefix: "/health" })
  .get("/", async () => checkHealth(repo), {
    response: {
      200: healthSchema,
    },
    detail: {
      tags: ["Health"],
      summary: "Health check",
      description: "Returns whether the service is up.",
    },
  })
