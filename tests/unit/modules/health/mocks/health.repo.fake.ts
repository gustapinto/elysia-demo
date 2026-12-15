import type { IHealthRepository } from "../../../../../src/modules/health/health.services"

// Configurable IHealthRepository: the database is either reachable or not.
export class FakeHealthRepo implements IHealthRepository {
  constructor(private reachable: boolean = true) {}

  setReachable(reachable: boolean) {
    this.reachable = reachable
  }

  async ping(): Promise<boolean> {
    return this.reachable
  }
}
