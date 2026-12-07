import type { TeamDto } from "@sports-tracker/shared";
import { SelectedTeamPreview } from "../selected-team-preview";
import { TeamPicker } from "../team-picker";
import { WizardFooter } from "../wizard-footer";

interface FavouritesStepProps {
  sport: string;
  clubId: number | null;
  nationalTeamId: number | null;
  onChangeClub: (teamId: number) => void;
  onChangeNationalTeam: (teamId: number) => void;
  onNext: () => void;
  onBack: () => void;
  isSubmitting: boolean;
}

export function FavouritesStep({
  sport,
  clubId,
  nationalTeamId,
  onChangeClub,
  onChangeNationalTeam,
  onNext,
  onBack,
  isSubmitting,
}: FavouritesStepProps) {
  function handleClubToggle(team: TeamDto) {
    onChangeClub(team.id);
  }

  function handleNationalToggle(team: TeamDto) {
    onChangeNationalTeam(team.id);
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-xl font-semibold capitalize">{sport} favourites</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Pick exactly one favourite club and one favourite national team.
        </p>
      </div>

      <div>
        <h2 className="text-sm font-semibold">Favourite club</h2>
        <p className="mb-2 text-xs text-muted-foreground">From the top 5 European leagues</p>
        {clubId && <SelectedTeamPreview sport={sport} kind="club" teamId={clubId} />}
        <TeamPicker sport={sport} kind="club" selected={clubId ? [clubId] : []} onToggle={handleClubToggle} />
      </div>

      <div>
        <h2 className="text-sm font-semibold">Favourite national team</h2>
        <p className="mb-2 text-xs text-muted-foreground">Required — can&apos;t be skipped</p>
        {nationalTeamId && <SelectedTeamPreview sport={sport} kind="national" teamId={nationalTeamId} />}
        <TeamPicker
          sport={sport}
          kind="national"
          selected={nationalTeamId ? [nationalTeamId] : []}
          onToggle={handleNationalToggle}
        />
      </div>

      <WizardFooter onBack={onBack} onNext={onNext} nextDisabled={!clubId || !nationalTeamId} isSubmitting={isSubmitting} />
    </div>
  );
}
