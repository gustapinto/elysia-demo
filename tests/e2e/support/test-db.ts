import { SQL } from "bun"
import { PostgreSqlContainer } from "@testcontainers/postgresql"
import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { makeDb } from "../../../src/db"

// One throwaway Postgres container per test run. This module is evaluated once, so the
// top-level await at the bottom starts it a single time and every spec file shares `db`
// (bun runs all specs in one process). The schema is built from db/init/*.sql, the source of
// truth. Testcontainers' reaper removes the container when the process ends, so nothing is
// left behind and the dev database is never touched. Only needs a running Docker daemon.
const start = async () => {
  const container = await new PostgreSqlContainer("postgres:17-alpine").start()
  const url = container.getConnectionUri()

  const raw = new SQL(url)
  const initDir = join(import.meta.dir, "../../../db/init")
  for (const file of readdirSync(initDir).filter((f) => f.endsWith(".sql")).sort()) {
    await raw.unsafe(readFileSync(join(initDir, file), "utf8"))
  }
  await raw.close()

  return makeDb(url)
}

export const db = await start()
