import { buildHealth } from "./health.logic"
import { Health } from "./health.models"

interface IHealthRepository { // Consumer side interface
  ping: () => boolean
}

export const checkHealth = (repo: IHealthRepository): Health => {
  return buildHealth(true, repo.ping())
}
