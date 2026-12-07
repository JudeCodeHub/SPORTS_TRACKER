import type { OnboardingStateDto, SportDto, TeamDto, TeamKind } from "@sports-tracker/shared";

export class ApiError extends Error {
  status: number;
  body: unknown;

  constructor(status: number, body: unknown) {
    const message =
      typeof body === "object" && body !== null && "message" in body
        ? String((body as { message: unknown }).message)
        : `Request failed (${status})`;
    super(message);
    this.status = status;
    this.body = body;
  }
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    credentials: "include",
  });

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new ApiError(res.status, body);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json() as Promise<T>;
}

export function getSports(): Promise<SportDto[]> {
  return apiFetch<SportDto[]>("/api/sports");
}

export function getOnboarding(): Promise<OnboardingStateDto> {
  return apiFetch<OnboardingStateDto>("/api/onboarding");
}

export function putOnboardingSports(sportIds: string[]): Promise<{ sports: string[] }> {
  return apiFetch("/api/onboarding/sports", {
    method: "PUT",
    body: JSON.stringify({ sportIds }),
  });
}

export function putOnboardingFavourites(
  sport: string,
  clubId: number,
  nationalTeamId: number,
): Promise<{ clubId: number; nationalTeamId: number }> {
  return apiFetch(`/api/onboarding/${sport}/favourites`, {
    method: "PUT",
    body: JSON.stringify({ clubId, nationalTeamId }),
  });
}

export function putOnboardingFollows(sport: string, teamIds: number[]): Promise<{ teamIds: number[] }> {
  return apiFetch(`/api/onboarding/${sport}/follows`, {
    method: "PUT",
    body: JSON.stringify({ teamIds }),
  });
}

export function postOnboardingComplete(): Promise<{ onboardingCompletedAt: string }> {
  return apiFetch("/api/onboarding/complete", { method: "POST" });
}

export function getTeams(params: {
  sport: string;
  kind: TeamKind;
  competition?: number;
  q?: string;
  ids?: number[];
}): Promise<TeamDto[]> {
  const search = new URLSearchParams({ sport: params.sport, kind: params.kind });
  if (params.competition) search.set("competition", String(params.competition));
  if (params.q) search.set("q", params.q);
  if (params.ids && params.ids.length > 0) search.set("ids", params.ids.join(","));
  return apiFetch(`/api/teams?${search.toString()}`);
}
