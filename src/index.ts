import { Elysia } from "elysia";
import { openapi } from "@elysia/openapi"
import { makeHealthRoutes } from "./modules/health/wire/health.routes";
import { HealthDB } from "./modules/health/wire/health.db";
import { makeUserRoutes } from "./modules/user/wire/user.routes";
import { UserDB } from "./modules/user/wire/user.db";
import { makeDb } from "./db";

const db = makeDb(process.env.DATABASE_URL!)
const healthDb = new HealthDB(db)
const userDb = new UserDB(db)

const app = new Elysia()
  .use(openapi())
  .use(makeHealthRoutes(healthDb))
  .use(makeUserRoutes(userDb))
  .listen(3000);

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`
);
