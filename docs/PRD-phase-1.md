# Sports Tracker — PRD v1 (Landing, Auth, Onboarding)

Last updated: 2026-12-07 · Owner: Jude (system architect)

## Overview

Phase 1 delivers a one-page landing site, sign-in with an email code or Google, and a football onboarding flow that saves each user's favourite and followed teams. It ends on an empty dashboard page. Football is the only live sport; the other six appear as "Coming soon".

**Product:** an all-in-one web app for following schedules across football, cricket, F1, MotoGP, tennis, badminton and basketball, with reminders on the phone.

**Goals for this phase**

- A new visitor understands the app and signs up in under a minute.
- Every signed-in user has exactly one favourite club and one favourite national team, plus any number of followed teams.
- The data model already supports adding more sports without schema changes.

**In scope**

- Landing page
- Authentication: email one-time code (OTP) and Google sign-in
- Onboarding: sport selection, favourites, follows (football only)
- Dashboard placeholder page with sign-out
- Route guards between the pages above

**Out of scope (later phases)**

- Fixtures, schedules and the real dashboard
- Reminders, push notifications, calendar feed
- Following whole competitions (leagues, cups)
- Sports other than football
- Editing favourites after onboarding (settings page)

## Tech stack

A pnpm monorepo holds two apps: a Vite + React frontend and a NestJS API, sharing Zod schemas through one package. Both talk to a single PostgreSQL database through the API only.

| Layer | Choice | Why |
| --- | --- | --- |
| Monorepo | pnpm workspaces | One repo, types shared between apps |
| Frontend | Vite + React + TypeScript | Fast dev server, simple single-page app |
| Routing | React Router | Client routes and route guards |
| UI | Tailwind CSS + shadcn/ui | Fast, consistent components |
| Data fetching | TanStack Query | Caching and loading states for API calls |
| Backend | NestJS + TypeScript | Modular API: auth, sports, teams, onboarding |
| Auth | Better Auth mounted in NestJS (Email OTP plugin + Google provider), React client in the frontend | Open source, users stored in our own database, no per-user cost |
| Email | Resend + React Email | Sends the 6-digit sign-in code |
| Database | PostgreSQL (Neon); optional local Postgres via Docker | Free tier, serverless-friendly |
| ORM | Drizzle (in the API) | Typed schema; Better Auth has a Drizzle adapter |
| Validation | Zod, schemas in `packages/shared` | Frontend and API validate with the same schemas |
| Football data | API-Football (free plan, 100 requests/day) | Teams seeded into our database by a script, not fetched per request |
| Hosting | Frontend on Vercel; API as a Docker container on Render or Railway | Separate deploys, CI/CD for both |

**Project structure**

```
sports-tracker/
├── apps/
│   ├── web/                 Vite + React frontend
│   │   └── src/
│   │       ├── pages/       landing, sign-in, onboarding, dashboard
│   │       ├── components/
│   │       ├── lib/         api client, auth client
│   │       └── routes/      router + guards
│   └── api/                 NestJS backend
│       ├── src/
│       │   ├── auth/
│       │   ├── sports/
│       │   ├── teams/
│       │   ├── onboarding/
│       │   └── db/          Drizzle schema + client
│       └── scripts/seed-teams.ts
├── packages/
│   └── shared/              Zod schemas + types for both apps
├── docs/
├── docker-compose.yml       local Postgres (optional)
├── pnpm-workspace.yaml
└── package.json
```

**Local development**: the frontend runs on port 5173 and the API on port 3000. Vite proxies `/api` to the API, so the browser only talks to `localhost:5173` and the session cookie is same-origin.

**Environment variables** (never committed; each app has a `.env.example`)

- `apps/api/.env`: `PORT`, `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `WEB_ORIGIN`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `RESEND_API_KEY`, `EMAIL_FROM`, `FOOTBALL_API_KEY` (seed script only; header `x-apisports-key`, base URL `https://v3.football.api-sports.io`)
- `apps/web/.env`: `VITE_API_URL` (empty in development, because of the proxy)
- Google OAuth redirect URI in development: `http://localhost:5173/api/auth/callback/google`

## User flow

A visitor goes landing → sign in → onboarding → dashboard; a returning user who has finished onboarding skips straight to the dashboard.

```
Landing page ──► Sign in ──► Onboarded? ──yes──► Dashboard
                (email code      │                   ▲
                 or Google)      no                  │ no
                                 ▼                   │
               Choose sports ──► Favourites ──► Follow more ──► More sports?
                                (1 club +       teams                │
                                 1 country)    (optional)            │
                                     ▲                               │
                                     └────────── yes, next sport ────┘
```

In this phase only football can be chosen, so the "More sports?" loop runs once; it repeats per sport once more sports go live.

## Landing page

A single scrolling page at `/` whose one job is to get the visitor to press "Get started".

| Section | Content | Action |
| --- | --- | --- |
| Navbar | Placeholder logo and app name (final branding later) | "Log in" → `/sign-in` |
| Hero | Headline ("Every match you care about, in one place"), one-line subtext, product screenshot or illustration | "Get started" → `/sign-in` |
| Sports strip | 7 sport icons; Football active, others marked "Coming soon" | None |
| How it works | 3 steps: pick your sports → choose favourite and followed teams → get reminders | None |
| Final call to action | Short line + button | "Get started" → `/sign-in` |
| Footer | GitHub link, author credit, year | Links |

**Requirements**

1. LP-1: Fully responsive from 360 px phones to desktop.
2. LP-2: A signed-in visitor is redirected away from `/` (see Routing and guards).
3. LP-3: Page title, meta description and Open Graph image set, so the LinkedIn link preview looks right.
4. LP-4: Static page (no data fetching), Lighthouse performance score of 90 or more.

## Authentication

Users sign in with a 6-digit code sent to their email, or with Google; there are no passwords. Sign-up and sign-in are the same flow: an unknown email creates a new account.

**Sign-in page (`/sign-in`)**

- "Continue with Google" button at the top
- Divider "or"
- Email field + "Send code" button
- After sending: 6-box code input, "Resend code" link (with countdown), "Use a different email" link

**Email code flow**

1. User enters an email and presses "Send code".
2. Server validates the email format, applies rate limits, and emails a 6-digit code through Resend.
3. User types the code; it auto-submits on the sixth digit.
4. On success a session is created. A new user goes to `/onboarding`; a returning user goes to `/dashboard`, or to `/onboarding` if they never finished it.

**Google flow**

1. User presses "Continue with Google" and approves on Google's screen.
2. Name, email and profile picture are saved from Google.
3. If an account with the same verified email already exists, Google is linked to it rather than creating a second account.
4. Redirect follows the same rule as step 4 above.

**Rules**

| Rule | Value |
| --- | --- |
| Code length | 6 digits |
| Code valid for | 10 minutes |
| Wrong attempts per code | 5, then the code is invalidated |
| Resend cooldown | 60 seconds |
| Codes sent per email | 5 per hour |
| Session length | 30 days, renewed on activity |
| Session storage | httpOnly, secure cookie |

**Error states**

| Situation | Message shown |
| --- | --- |
| Wrong code | "That code isn't right. Try again." |
| Expired code | "This code has expired. Send a new one." |
| Too many attempts | "Too many tries. Send a new code." |
| Rate limit hit | "Too many codes sent. Try again in a few minutes." |
| Email failed to send | "We couldn't send the email. Try again." |
| Google cancelled | Back on `/sign-in`, no error banner |

**Sign-in email**

- Subject: "Your sign-in code: 123456"
- Body: app name, the code in large type, "Expires in 10 minutes", and a note to ignore it if the request wasn't theirs.

**Sign-out**: a button on the dashboard placeholder ends the session and returns to `/`.

## Onboarding

At `/onboarding`, the user picks sports, then chooses one favourite club, one favourite national team, and any extra teams to follow for each sport they picked. Only football is selectable in this phase.

**Step 1: Choose your sports**

- Grid of 7 sport cards with icon and name.
- Football is selectable; the other 6 are greyed out with a "Coming soon" badge.
- Multi-select; at least 1 sport is required to continue.

**Step 2: Football favourites**

- 2a Favourite club: exactly 1 required. Searchable list of clubs from the top 5 leagues, grouped by league (Premier League, La Liga, Serie A, Bundesliga, Ligue 1), each with its crest.
- 2b Favourite national team: exactly 1 required, cannot be skipped. Searchable list of national teams with flags.
- The chosen favourite is highlighted and shown at the top of the step.

**Step 3: Follow more teams**

- Two tabs: Clubs and National teams.
- Multi-select, optional, with a "Skip" button.
- Favourites are shown as already selected and cannot be removed here.
- A counter shows how many teams are followed.

**Step 4: Next sport or finish**

- If the user picked more sports in step 1, steps 2 and 3 repeat for each one (from phase 2 onwards).
- On the last sport, a summary shows each sport with its favourite(s) and followed teams, then "Go to dashboard".

**Rules**

1. OB-1: A progress bar shows the current step.
2. OB-2: "Back" keeps all earlier choices.
3. OB-3: Each step is saved to the database when the user presses "Next", so a page refresh resumes at the same step.
4. OB-4: Finishing sets `onboardingCompletedAt` on the user and redirects to `/dashboard`.
5. OB-5: Search filters as the user types (debounced 250 ms) and matches team name and short name.
6. OB-6: Works on phones: one column, sticky "Next" button at the bottom.

**Team data**

- Clubs: every club in the current season of the 5 leagues (about 96).
- National teams: all FIFA member nations (211).
- Loaded once by a seed script from API-Football into the `team` and `competition` tables; onboarding never calls the external API.
- The seed script must stay well inside the free plan's 100 requests/day and be safe to re-run (upsert on `externalId`).

**Built for more sports later**

Favourites and follows are stored per sport against a generic team record, so cricket (teams), F1 (constructor and driver), tennis (players) and the rest reuse the same screens and tables. Which "favourite" slots each sport has will be defined when that sport is added.

## Dashboard placeholder and routing

`/dashboard` is a boilerplate page in this phase. It shows "Welcome, {name}", a "Dashboard coming soon" line and a "Sign out" button, and it only exists so the guards and redirects can be tested from start to finish.

**Where each user lands**

| Route | Not signed in | Signed in, onboarding not finished | Signed in, onboarded |
| --- | --- | --- | --- |
| `/` | Show landing | → `/onboarding` | → `/dashboard` |
| `/sign-in` | Show sign-in | → `/onboarding` | → `/dashboard` |
| `/onboarding` | → `/sign-in` | Show onboarding | → `/dashboard` |
| `/dashboard` | → `/sign-in` | → `/onboarding` | Show dashboard |

**Implementation**

- Frontend: React Router guards (`RedirectIfSignedIn`, `RequireAuth`, `RequireOnboarded`) read the session from Better Auth's React client and redirect as in the table above.
- `onboardingCompletedAt` is a Better Auth additional field on the user, so it arrives with the session and needs no extra request.
- API: a NestJS `SessionGuard` returns 401 for any protected route called without a valid session.
- Production: frontend and API live on subdomains of one domain (for example `app.` and `api.`), with the cookie set on the parent domain.

## Data model

The database has 4 tables from Better Auth plus 5 app tables. Every favourite and follow is a row in `user_team`, so new sports need no schema change.

| Table | Key columns | Purpose |
| --- | --- | --- |
| `user` | id, name, email, emailVerified, image, **onboardingCompletedAt**, createdAt | Better Auth user + onboarding flag |
| `session` | id, userId, token, expiresAt | Better Auth sessions |
| `account` | id, userId, providerId, accountId | Better Auth linked logins (Google) |
| `verification` | id, identifier, value, expiresAt | Better Auth one-time codes |
| `sport` | id, slug, name, iconUrl, isActive | The 7 sports; only football `isActive = true` |
| `competition` | id, sportId, externalId, name, country, logoUrl | Leagues, used to group clubs in onboarding |
| `team` | id, sportId, competitionId (nullable), externalId, name, shortName, kind (`club` / `national`), country, logoUrl | Every selectable team |
| `user_sport` | userId, sportId, createdAt | Sports the user picked in step 1 |
| `user_team` | userId, teamId, sportId, kind, isFavourite, createdAt | Favourites and follows |

**Constraints**

- `user_team` primary key: (userId, teamId), so a team can't be added twice.
- Partial unique index on `user_team` (userId, sportId, kind) where `isFavourite = true`: at most one favourite club and one favourite national team per sport.
- `team.externalId` is unique per sport, so the seed script can re-run safely (upsert).
- Deleting a user cascades to `session`, `account`, `user_sport` and `user_team`.

## API routes

Better Auth, mounted inside NestJS, serves all sign-in endpoints under `/api/auth/*`. The app adds 7 routes for sports, team search and onboarding, all of which require a session except `GET /api/sports`.

| Method | Route | Body / query | Returns |
| --- | --- | --- | --- |
| * | `/api/auth/*` | Better Auth (send code, verify code, Google callback, session, sign-out) | Handled by the library |
| GET | `/api/sports` | None | All sports with `isActive` |
| GET | `/api/teams` | `sport`, `kind`, `competition?`, `q?` | Matching teams, max 50 |
| GET | `/api/onboarding` | None | Saved sports, favourites, follows and the current step |
| PUT | `/api/onboarding/sports` | `{ sportIds: string[] }` | Saved sports |
| PUT | `/api/onboarding/:sport/favourites` | `{ clubId, nationalTeamId }` | Saved favourites |
| PUT | `/api/onboarding/:sport/follows` | `{ teamIds: string[] }` | Saved follows |
| POST | `/api/onboarding/complete` | None | Sets `onboardingCompletedAt` |

- Every body is validated with Zod; invalid input returns 400 with field errors.
- `complete` returns 422 if any selected sport is missing a required favourite.
- Each route group is a NestJS module with its own controller and service.

## Quality and acceptance

This phase is done when a brand-new user can go from the landing page to the dashboard on a phone, with every choice saved and every guard working.

**Non-functional requirements**

- Security: secrets only in environment variables; httpOnly secure cookies; rate limits on code sending; no session or code values in logs.
- Accessibility: every input labelled, full keyboard navigation through onboarding, visible focus states, colour contrast at WCAG AA.
- Responsive: tested at 360 px, 768 px and 1280 px wide.
- Code quality: TypeScript strict mode, ESLint + Prettier, GitHub Actions running lint, type-check and build on every push.

**Acceptance criteria**

- [ ] Landing page renders with all 6 sections and both "Get started" buttons lead to `/sign-in`
- [ ] New email → code arrives → correct code creates an account and opens `/onboarding`
- [ ] Wrong, expired and over-limit codes show the messages in the Authentication section
- [ ] Google sign-in creates an account; Google with an existing email links to that account
- [ ] Only football can be selected in step 1
- [ ] Onboarding can't continue without 1 favourite club and 1 favourite national team
- [ ] Refreshing mid-onboarding resumes at the same step with choices intact
- [ ] Finishing onboarding lands on `/dashboard`, and the database holds the correct `user_sport` and `user_team` rows
- [ ] All 12 cells of the routing table redirect as specified
- [ ] Sign-out returns to `/` and `/dashboard` then redirects to `/sign-in`
- [ ] Seed script loads the 5 leagues' clubs and all national teams, and re-running it creates no duplicates
