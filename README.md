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
