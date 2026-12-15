import { sql } from "drizzle-orm"
import type { Db } from "../../../db"

export class HealthDB {
  constructor(private readonly db: Db) {}

  async ping(): Promise<boolean> {
    try {
      await this.db.execute(sql`select 1`)
      return true
    } catch {
      return false
    }
  }
}
