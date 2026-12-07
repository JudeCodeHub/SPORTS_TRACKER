# Sports Tracker

An all-in-one web app for following schedules across football, cricket, F1, MotoGP, tennis,
badminton and basketball

## Prerequisites

- Node.js (version pinned in [`.nvmrc`](./.nvmrc))
- [pnpm](https://pnpm.io) (version pinned in `package.json#packageManager`)
- Docker, if you want a local Postgres instead of a hosted one (e.g. [Neon](https://neon.tech))

## Install

```bash
pnpm install
```

Copy the example env files and fill in values:

```bash
cp apps/web/.env.example apps/web/.env
cp apps/api/.env.example apps/api/.env
```

For local development without a hosted database, start Postgres with Docker:

```bash
docker compose up -d
```

## Run

```bash
pnpm dev
```

This starts the web app on `http://localhost:3000` and the API on `http://localhost:4000`.
Next.js rewrites `/api/*` requests to the API, so the browser only talks to one origin and
the session cookie stays first-party.

## Other commands

```bash
pnpm build       # build all apps and packages
pnpm lint        # lint the whole repo
pnpm typecheck   # type-check every package
pnpm format      # format with Prettier
```

## Project structure

```
sports-tracker/
├── apps/
│   ├── web/                 Next.js frontend (App Router), frontend only
│   │   └── src/
│   │       ├── app/
│   │       │   ├── (marketing)/page.tsx   landing
│   │       │   ├── (auth)/sign-in/        sign-in
│   │       │   └── (app)/                 onboarding, dashboard
│   │       ├── components/
│   │       ├── lib/         api client, auth client
│   │       └── proxy.ts     route guards (middleware)
│   └── api/                 NestJS backend
│       ├── src/
│       │   ├── auth/
│       │   ├── sports/
│       │   ├── teams/
│       │   ├── onboarding/
│       │   └── db/          Drizzle schema + client
│       └── drizzle.config.ts
├── packages/
│   └── shared/               Zod schemas + types for both apps
├── docs/
├── docker-compose.yml         local Postgres (optional)
├── pnpm-workspace.yaml
└── package.json
```
