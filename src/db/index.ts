import { drizzle } from "drizzle-orm/bun-sql"
import * as schema from "./schema"

export const makeDb = (url: string) => drizzle(url, { schema })

export type Db = ReturnType<typeof makeDb>
