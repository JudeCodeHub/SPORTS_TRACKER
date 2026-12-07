"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Check } from "lucide-react";
import type { TeamDto, TeamKind } from "@sports-tracker/shared";
import { getTeams } from "@/lib/api";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { cn } from "@/lib/utils";

interface TeamPickerProps {
  sport: string;
  kind: TeamKind;
  selected: number[];
  locked?: number[];
  onToggle: (team: TeamDto) => void;
  emptyLabel?: string;
}

function groupByCompetition(items: TeamDto[]): Record<string, TeamDto[]> {
  const groups: Record<string, TeamDto[]> = {};
  for (const item of items) {
    const key = item.competitionName ?? "Other";
    groups[key] ??= [];
    groups[key].push(item);
  }
  return groups;
}

export function TeamPicker({ sport, kind, selected, locked = [], onToggle, emptyLabel }: TeamPickerProps) {
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebouncedValue(query, 250);

  const teamsQuery = useQuery({
    queryKey: ["teams", sport, kind, debouncedQuery],
    queryFn: () => getTeams({ sport, kind, q: debouncedQuery || undefined }),
  });

  const teams = teamsQuery.data ?? [];
  const grouped = kind === "club" ? groupByCompetition(teams) : null;

  return (
    <div className="flex flex-col gap-3">
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={kind === "club" ? "Search clubs…" : "Search national teams…"}
        aria-label={kind === "club" ? "Search clubs" : "Search national teams"}
        className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />

      {teamsQuery.isLoading && <p className="text-sm text-muted-foreground">Searching…</p>}
      {!teamsQuery.isLoading && teams.length === 0 && (
        <p className="text-sm text-muted-foreground">{emptyLabel ?? "No results"}</p>
      )}

      <div className="flex max-h-80 flex-col gap-4 overflow-y-auto">
        {grouped
          ? Object.entries(grouped).map(([league, items]) => (
              <div key={league} className="flex flex-col gap-1">
                <h4 className="px-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">{league}</h4>
                {items.map((team) => (
                  <TeamRow
                    key={team.id}
                    team={team}
                    selected={selected.includes(team.id)}
                    locked={locked.includes(team.id)}
                    onToggle={onToggle}
                  />
                ))}
              </div>
            ))
          : teams.map((team) => (
              <TeamRow
                key={team.id}
                team={team}
                selected={selected.includes(team.id)}
                locked={locked.includes(team.id)}
                onToggle={onToggle}
              />
            ))}
      </div>
    </div>
  );
}

function TeamRow({
  team,
  selected,
  locked,
  onToggle,
}: {
  team: TeamDto;
  selected: boolean;
  locked: boolean;
  onToggle: (team: TeamDto) => void;
}) {
  return (
    <button
      type="button"
      disabled={locked}
      onClick={() => onToggle(team)}
      aria-pressed={selected}
      className={cn(
        "flex items-center gap-3 rounded-lg border px-3 py-2 text-left text-sm transition-colors",
        selected ? "border-accent bg-accent/10" : "border-border hover:bg-secondary",
        locked && "cursor-not-allowed opacity-70",
      )}
    >
      {team.logoUrl ? (
        <img src={team.logoUrl} alt="" className="h-6 w-6 shrink-0 rounded-full object-contain" />
      ) : (
        <span className="h-6 w-6 shrink-0 rounded-full bg-secondary" />
      )}
      <span className="flex-1 truncate">{team.name}</span>
      {locked && <span className="shrink-0 text-xs text-muted-foreground">Favourite</span>}
      {selected && !locked && <Check className="h-4 w-4 shrink-0 text-accent" />}
    </button>
  );
}
