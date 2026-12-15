import { buildHealth } from "./health.logic"
import { Health } from "./health.models"

export interface IHealthRepository { // Consumer side interface
  ping: () => Promise<boolean>
}

export const checkHealth = async (repo: IHealthRepository): Promise<Health> => {
  const isDbHealthy = await repo.ping()

  return buildHealth(true, isDbHealthy)
}
