import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { eq } from "drizzle-orm";
import { db, pool } from "./db";
import { competition, sport, team } from "../src/db/schema";
import nationalTeamsData from "../src/db/seed-data/national-teams.json";

const BASE_URL = "https://api.football-data.org/v4";
const CACHE_DIR = path.resolve(__dirname, "../.cache/football-data");
const REFRESH = process.argv.includes("--refresh");

// Free plan: 10 requests/minute.
const REQUEST_SPACING_MS = 6500;

const FOOTBALL_DATA_API_KEY = process.env.FOOTBALL_DATA_API_KEY;
if (!FOOTBALL_DATA_API_KEY) {
  throw new Error("FOOTBALL_DATA_API_KEY is required to run this script");
}

let requestCount = 0;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function apiGet<T>(endpoint: string): Promise<T> {
  const url = new URL(`${BASE_URL}${endpoint}`);

  const cacheKey = createHash("sha256").update(url.toString()).digest("hex");
  const cacheFile = path.join(CACHE_DIR, `${cacheKey}.json`);

  if (!REFRESH) {
    try {
      const cached = await readFile(cacheFile, "utf-8");
      console.log(`[cache hit] ${url.pathname}`);
      return JSON.parse(cached) as T;
    } catch {
      // not cached yet, fall through to a live request
    }
  }

  await sleep(REQUEST_SPACING_MS);
  const res = await fetch(url, { headers: { "X-Auth-Token": FOOTBALL_DATA_API_KEY! } });
  requestCount++;
  if (!res.ok) {
    throw new Error(`football-data.org request failed: ${res.status} ${res.statusText} (${url.pathname})`);
  }
  const body = (await res.json()) as T;

  await mkdir(CACHE_DIR, { recursive: true });
  await writeFile(cacheFile, JSON.stringify(body));
  console.log(`[live request #${requestCount}] ${url.pathname}`);

  return body;
}

interface FdCompetition {
  id: number;
  name: string;
  area: { name: string };
  emblem: string | null;
}

interface FdTeam {
  id: number;
  name: string;
  shortName: string | null;
  tla: string | null;
  area: { name: string };
  crest: string | null;
}

interface FdTeamsResponse {
  teams: FdTeam[];
}

const COMPETITION_CODES = ["PL", "PD", "SA", "BL1", "FL1"];
const EXPECTED_CLUB_COUNTS = new Set([18, 20]);

async function getFootballSportId(): Promise<number> {
  const [row] = await db.select().from(sport).where(eq(sport.slug, "football"));
  if (!row) {
    throw new Error("No 'football' row in sport table — run `pnpm run db:seed:sports` first");
  }
  return row.id;
}

async function upsertCompetition(input: {
  sportId: number;
  externalId: string;
  name: string;
  country: string | null;
  logoUrl: string | null;
}) {
  const [row] = await db
    .insert(competition)
    .values({ ...input, provider: "football-data" })
    .onConflictDoUpdate({
      target: [competition.sportId, competition.provider, competition.externalId],
      set: { name: input.name, country: input.country, logoUrl: input.logoUrl },
    })
    .returning();
  if (!row) {
    throw new Error(`Failed to upsert competition ${input.name}`);
  }
  return row;
}

async function upsertTeam(input: {
  sportId: number;
  competitionId: number | null;
  provider: "football-data" | "static";
  externalId: string;
  name: string;
  shortName: string;
  kind: "club" | "national";
  country: string | null;
  logoUrl: string | null;
}) {
  await db
    .insert(team)
    .values(input)
    .onConflictDoUpdate({
      target: [team.sportId, team.provider, team.externalId],
      set: {
        name: input.name,
        shortName: input.shortName,
        kind: input.kind,
        competitionId: input.competitionId,
        country: input.country,
        logoUrl: input.logoUrl,
      },
    });
}

async function seedClubs(sportId: number) {
  let total = 0;

  for (const code of COMPETITION_CODES) {
    const competitionData = await apiGet<FdCompetition>(`/competitions/${code}`);
    const competitionRow = await upsertCompetition({
      sportId,
      externalId: String(competitionData.id),
      name: competitionData.name,
      country: competitionData.area.name,
      logoUrl: competitionData.emblem,
    });

    const teamsResp = await apiGet<FdTeamsResponse>(`/competitions/${code}/teams`);
    if (!EXPECTED_CLUB_COUNTS.has(teamsResp.teams.length)) {
      throw new Error(
        `Expected 18 or 20 clubs for competition ${code}, got ${teamsResp.teams.length}`,
      );
    }

    for (const t of teamsResp.teams) {
      await upsertTeam({
        sportId,
        competitionId: competitionRow.id,
        provider: "football-data",
        externalId: String(t.id),
        name: t.name,
        shortName: t.tla ?? t.shortName ?? t.name,
        kind: "club",
        country: t.area.name,
        logoUrl: t.crest,
      });
    }

    console.log(`${code}: ${teamsResp.teams.length} clubs`);
    total += teamsResp.teams.length;
  }

  return total;
}

interface NationalTeamEntry {
  fifaCode: string;
  name: string;
  iso2: string;
  confederation: string;
}

function validateNationalTeamsData(entries: NationalTeamEntry[]) {
  if (entries.length !== 211) {
    throw new Error(`Expected exactly 211 national teams, got ${entries.length}`);
  }

  const fifaCodes = new Set<string>();
  const iso2Codes = new Set<string>();
  for (const entry of entries) {
    if (fifaCodes.has(entry.fifaCode)) {
      throw new Error(`Duplicate fifaCode: ${entry.fifaCode}`);
    }
    fifaCodes.add(entry.fifaCode);

    if (iso2Codes.has(entry.iso2)) {
      throw new Error(`Duplicate iso2: ${entry.iso2}`);
    }
    iso2Codes.add(entry.iso2);
  }
}

async function seedNationalTeams(sportId: number) {
  const entries = nationalTeamsData as NationalTeamEntry[];
  validateNationalTeamsData(entries);

  for (const entry of entries) {
    await upsertTeam({
      sportId,
      competitionId: null,
      provider: "static",
      externalId: entry.fifaCode,
      name: entry.name,
      shortName: entry.fifaCode,
      kind: "national",
      country: entry.name,
      logoUrl: `https://flagcdn.com/w160/${entry.iso2}.png`,
    });
  }

  return entries.length;
}

async function main() {
  const sportId = await getFootballSportId();
  const clubCount = await seedClubs(sportId);
  const nationalCount = await seedNationalTeams(sportId);
  console.log(`Done. ${clubCount} clubs, ${nationalCount} national teams, ${requestCount} live API requests used.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
