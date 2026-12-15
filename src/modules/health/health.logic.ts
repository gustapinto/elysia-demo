import { Health, HealthStatus } from "./health.models";

export const buildStatus = (isTruthy: boolean): HealthStatus => isTruthy ? 'yes' : 'no'

export const buildHealth = (isHealthy: boolean, isDbHealthy: boolean): Health => {
  return {
    healthy: buildStatus(isHealthy),
    db: {
      healthy: buildStatus(isDbHealthy)
    }
  }
}
