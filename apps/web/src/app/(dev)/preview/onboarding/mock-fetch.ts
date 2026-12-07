import { MOCK_CLUBS, MOCK_NATIONAL_TEAMS } from "./mock-data";

function buildMockTeamsResponse(url: string): Response | null {
  const parsed = new URL(url, "http://localhost");
  if (!parsed.pathname.startsWith("/api/teams")) return null;

  const kind = parsed.searchParams.get("kind");
  const q = parsed.searchParams.get("q")?.toLowerCase();
  const idsParam = parsed.searchParams.get("ids");

  let pool = kind === "national" ? MOCK_NATIONAL_TEAMS : MOCK_CLUBS;

  if (idsParam) {
    const ids = idsParam.split(",").map(Number);
    pool = pool.filter((team) => ids.includes(team.id));
  } else if (q) {
    pool = pool.filter(
      (team) => team.name.toLowerCase().includes(q) || team.shortName?.toLowerCase().includes(q),
    );
  }

  return new Response(JSON.stringify(pool), { status: 200, headers: { "Content-Type": "application/json" } });
}

let originalFetch: typeof window.fetch | null = null;

// Installed synchronously (not inside a useEffect) so it's active before any
// child component's own query effect fires on mount -- React runs child
// effects before parent effects, so a parent-level useEffect would be too
// late to catch the very first /api/teams request.
export function installMockApi() {
  if (typeof window === "undefined" || originalFetch) return;
  originalFetch = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
    const mocked = buildMockTeamsResponse(url);
    if (mocked) return mocked;
    return originalFetch!(input, init);
  };
}

export function uninstallMockApi() {
  if (!originalFetch) return;
  window.fetch = originalFetch;
  originalFetch = null;
}
