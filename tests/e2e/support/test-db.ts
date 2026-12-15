import { SQL } from "bun"
import { setDefaultTimeout } from "bun:test"
import { PostgreSqlContainer } from "@testcontainers/postgresql"
import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { makeDb } from "../../../src/db"

// Starting the container (image pull, boot) can exceed bun's 5s default for hooks and tests.
// Set here, not in bunfig.toml, because bunfig's `timeout` is not applied to hooks.
setDefaultTimeout(120_000)

type TestDb = ReturnType<typeof makeDb>

let started: Promise<TestDb> | undefined

// One throwaway Postgres container per `bun e2e` run (shared by every spec file, which bun
// runs sequentially in one process), with the schema built from db/init/*.sql, the source of
// truth. Testcontainers' reaper removes the container when the process ends, so nothing is
// left behind and the dev database is never touched. Only needs a running Docker daemon.
export const setupTestDb = (): Promise<TestDb> => (started ??= start())

const start = async (): Promise<TestDb> => {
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
