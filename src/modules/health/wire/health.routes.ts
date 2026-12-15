import { Elysia } from "elysia"
import { healthSchema } from "../health.models"
import { checkHealth } from "../health.services"
import { HealthDB } from "./health.db"

export const makeHealthRoutes = (healthDb: HealthDB) => new Elysia({ prefix: "/health" })
  .get("/", async () => checkHealth(healthDb), {
    response: {
      200: healthSchema,
    },
    detail: {
      tags: ["Health"],
      summary: "Health check",
      description: "Returns whether the service is up.",
    },
  })
