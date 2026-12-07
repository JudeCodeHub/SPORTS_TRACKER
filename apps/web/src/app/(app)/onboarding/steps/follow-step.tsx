"use client";

import { useState } from "react";
import type { TeamDto, TeamKind } from "@sports-tracker/shared";
import { cn } from "@/lib/utils";
import { TeamPicker } from "../team-picker";
import { WizardFooter } from "../wizard-footer";

interface FollowStepProps {
  sport: string;
  clubId: number | null;
  nationalTeamId: number | null;
  follows: number[];
  onToggleFollow: (teamId: number) => void;
  onNext: () => void;
  onBack: () => void;
  isSubmitting: boolean;
}

const TABS: { kind: TeamKind; label: string }[] = [
  { kind: "club", label: "Clubs" },
  { kind: "national", label: "National teams" },
];

export function FollowStep({
  sport,
  clubId,
  nationalTeamId,
  follows,
  onToggleFollow,
  onNext,
  onBack,
  isSubmitting,
}: FollowStepProps) {
  const [activeTab, setActiveTab] = useState<TeamKind>("club");

  const favouriteId = activeTab === "club" ? clubId : nationalTeamId;
  const lockedIds = favouriteId ? [favouriteId] : [];
  const selectedIds = favouriteId ? [...follows, favouriteId] : follows;

  function handleToggle(team: TeamDto) {
    if (team.id === favouriteId) return;
    onToggleFollow(team.id);
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Follow more teams</h1>
        <span className="text-sm text-muted-foreground">{follows.length} followed</span>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">Optional — you can skip this and add more later.</p>

      <div className="mt-4 flex gap-2 border-b border-border">
        {TABS.map((tab) => (
          <button
            key={tab.kind}
            type="button"
            onClick={() => setActiveTab(tab.kind)}
            className={cn(
              "border-b-2 px-3 py-2 text-sm font-medium transition-colors",
              activeTab === tab.kind
                ? "border-accent text-accent"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="mt-4">
        <TeamPicker sport={sport} kind={activeTab} selected={selectedIds} locked={lockedIds} onToggle={handleToggle} />
      </div>

      <WizardFooter onBack={onBack} onNext={onNext} nextLabel="Next" skip={follows.length === 0} isSubmitting={isSubmitting} />
    </div>
  );
}
