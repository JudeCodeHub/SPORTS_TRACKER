import type { SportDto, TeamDto } from "@sports-tracker/shared";

function placeholderLogo(label: string, bg: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" rx="8" fill="${bg}"/><text x="32" y="38" font-size="20" font-family="sans-serif" fill="#fff" text-anchor="middle">${label}</text></svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

export const MOCK_SPORTS: SportDto[] = [
  { id: 1, slug: "football", name: "Football", iconUrl: null, isActive: true },
  { id: 2, slug: "cricket", name: "Cricket", iconUrl: null, isActive: false },
  { id: 3, slug: "f1", name: "Formula 1", iconUrl: null, isActive: false },
  { id: 4, slug: "motogp", name: "MotoGP", iconUrl: null, isActive: false },
  { id: 5, slug: "tennis", name: "Tennis", iconUrl: null, isActive: false },
  { id: 6, slug: "badminton", name: "Badminton", iconUrl: null, isActive: false },
  { id: 7, slug: "basketball", name: "Basketball", iconUrl: null, isActive: false },
];

export const MOCK_CLUBS: TeamDto[] = [
  {
    id: 1001,
    sportId: 1,
    competitionId: 1,
    competitionName: "Premier League",
    name: "Arsenal FC",
    shortName: "ARS",
    kind: "club",
    country: "England",
    logoUrl: placeholderLogo("ARS", "#ef0107"),
  },
  {
    id: 1002,
    sportId: 1,
    competitionId: 1,
    competitionName: "Premier League",
    name: "Manchester City FC",
    shortName: "MCI",
    kind: "club",
    country: "England",
    logoUrl: placeholderLogo("MCI", "#6cabdd"),
  },
  {
    id: 1003,
    sportId: 1,
    competitionId: 2,
    competitionName: "La Liga",
    name: "Real Madrid CF",
    shortName: "RMA",
    kind: "club",
    country: "Spain",
    logoUrl: placeholderLogo("RMA", "#fabe00"),
  },
  {
    id: 1004,
    sportId: 1,
    competitionId: 3,
    competitionName: "Bundesliga",
    name: "FC Bayern München",
    shortName: "FCB",
    kind: "club",
    country: "Germany",
    logoUrl: placeholderLogo("FCB", "#dc052d"),
  },
];

export const MOCK_NATIONAL_TEAMS: TeamDto[] = [
  {
    id: 2001,
    sportId: 1,
    competitionId: null,
    competitionName: null,
    name: "Brazil",
    shortName: "BRA",
    kind: "national",
    country: "Brazil",
    logoUrl: placeholderLogo("BRA", "#009739"),
  },
  {
    id: 2002,
    sportId: 1,
    competitionId: null,
    competitionName: null,
    name: "Germany",
    shortName: "GER",
    kind: "national",
    country: "Germany",
    logoUrl: placeholderLogo("GER", "#000000"),
  },
  {
    id: 2003,
    sportId: 1,
    competitionId: null,
    competitionName: null,
    name: "France",
    shortName: "FRA",
    kind: "national",
    country: "France",
    logoUrl: placeholderLogo("FRA", "#0055a4"),
  },
];

export const MOCK_TEAMS: TeamDto[] = [...MOCK_CLUBS, ...MOCK_NATIONAL_TEAMS];
