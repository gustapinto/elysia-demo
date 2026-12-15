import { defineConfig } from "drizzle-kit"

// Database-first: the database is the source of truth (see db/init).
// `bun run db:pull` introspects it and regenerates src/db/schema.ts.
export default defineConfig({
  dialect: "postgresql",
  out: "./src/db",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
})
