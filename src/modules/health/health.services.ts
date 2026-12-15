import { buildHealth } from "./health.logic"
import { Health } from "./health.models"

export interface IHealthRepository { // Consumer side interface
  ping: () => Promise<boolean>
}

export const checkHealth = async (healthRepository: IHealthRepository): Promise<Health> => {
  const isDbHealthy = await healthRepository.ping()

  return buildHealth(true, isDbHealthy)
}
