import { z } from "zod"

const healthStatusSchema = z.literal(['yes', 'no'])

export const healthSchema = z.object({
  healthy: healthStatusSchema,
  db: z.object({
    healthy: healthStatusSchema,
  })
})

export type HealthStatus = z.infer<typeof healthStatusSchema>
export type Health = z.infer<typeof healthSchema>
