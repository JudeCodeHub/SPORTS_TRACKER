"use client";

import { useQuery } from "@tanstack/react-query";
import type { TeamKind } from "@sports-tracker/shared";
import { getTeams } from "@/lib/api";

interface SelectedTeamPreviewProps {
  sport: string;
  kind: TeamKind;
  teamId: number;
}

export function SelectedTeamPreview({ sport, kind, teamId }: SelectedTeamPreviewProps) {
  const { data } = useQuery({
    queryKey: ["teams", sport, kind, "ids", teamId],
    queryFn: () => getTeams({ sport, kind, ids: [teamId] }),
  });

  const team = data?.[0];
  if (!team) return null;

  return (
    <div className="mb-2 flex items-center gap-3 rounded-lg border border-accent bg-accent/10 px-3 py-2 text-sm font-medium">
      {team.logoUrl ? (
        <img src={team.logoUrl} alt="" className="h-6 w-6 rounded-full object-contain" />
      ) : (
        <span className="h-6 w-6 rounded-full bg-secondary" />
      )}
      {team.name}
    </div>
  );
}
