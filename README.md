# Elysia with Bun runtime

## Getting Started
To get started with this template, simply paste this command into your terminal:
```bash
bun create elysia ./elysia-example
```

## Development
To start the development server run:
```bash
bun run dev
```

Open http://localhost:3000/ with your browser to see the result.

## Database
Postgres + Drizzle, database-first: the SQL in `db/init` is the source of truth and `src/db/schema.ts` is generated from it.
```bash
cp .env.example .env
bun run db:up     # starts Postgres and applies db/init/*.sql on first boot
bun run db:pull   # regenerates src/db/schema.ts from the live database
```

## Users API
`POST /users`, `GET /users`, `GET /users/:id`, `PATCH /users/:id`, `DELETE /users/:id` (docs at `/openapi`).

## Tests
Behaviour is always exercised first as **unit tests** (models, logic, services, with in-memory fakes). Everything under `wire/` (routes and database adapters) is covered by **e2e tests** against the real database: journeys and contracts.
```bash
bun test      # everything
bun unit      # tests/unit: no database, no Docker needed
bun e2e       # tests/e2e: needs a running Docker daemon (testcontainers)
```
E2E tests start their own throwaway Postgres 17 with testcontainers and build its schema from `db/init/*.sql`, so they need no `.env`, no `db:up` and never touch dev data. The container is removed automatically when the run ends.
