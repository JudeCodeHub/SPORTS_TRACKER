"use client";

import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getTeams } from "@/lib/api";
import { WizardFooter } from "../wizard-footer";

interface SportSummaryData {
  clubId: number | null;
  nationalTeamId: number | null;
  follows: number[];
}

interface SummaryStepProps {
  sportIds: string[];
  sportsData: Record<string, SportSummaryData>;
  onFinish: () => void;
  isSubmitting: boolean;
}

function SportSummaryCard({ sport, data }: { sport: string; data: SportSummaryData }) {
  const favouriteIds = [data.clubId, data.nationalTeamId].filter((id): id is number => id !== null);
  const allIds = [...favouriteIds, ...data.follows];

  const clubsQuery = useQuery({
    queryKey: ["teams", sport, "club", "ids", allIds],
    queryFn: () => getTeams({ sport, kind: "club", ids: allIds }),
    enabled: allIds.length > 0,
  });
  const nationalQuery = useQuery({
    queryKey: ["teams", sport, "national", "ids", allIds],
    queryFn: () => getTeams({ sport, kind: "national", ids: allIds }),
    enabled: allIds.length > 0,
  });

  const club = clubsQuery.data?.find((t) => t.id === data.clubId);
  const nationalTeam = nationalQuery.data?.find((t) => t.id === data.nationalTeamId);
  const followedClubs = clubsQuery.data?.filter((t) => data.follows.includes(t.id)) ?? [];
  const followedNational = nationalQuery.data?.filter((t) => data.follows.includes(t.id)) ?? [];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="capitalize">{sport}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 text-sm">
        <div>
          <p className="text-xs font-semibold text-muted-foreground uppercase">Favourites</p>
          <p>{club?.name ?? "—"}</p>
          <p>{nationalTeam?.name ?? "—"}</p>
        </div>
        {(followedClubs.length > 0 || followedNational.length > 0) && (
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase">Following</p>
            <p>{[...followedClubs, ...followedNational].map((t) => t.name).join(", ")}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function SummaryStep({ sportIds, sportsData, onFinish, isSubmitting }: SummaryStepProps) {
  return (
    <div>
      <h1 className="text-xl font-semibold">You&apos;re all set</h1>
      <p className="mt-1 text-sm text-muted-foreground">Here&apos;s what you picked.</p>

      <div className="mt-6 flex flex-col gap-4">
        {sportIds.map((sport) => {
          const data = sportsData[sport];
          if (!data) return null;
          return <SportSummaryCard key={sport} sport={sport} data={data} />;
        })}
      </div>

      <WizardFooter onNext={onFinish} nextLabel="Go to dashboard" isSubmitting={isSubmitting} />
    </div>
  );
}
