"use client";

import { useEffect, useState } from "react";
import { SportsStep } from "@/app/(app)/onboarding/steps/sports-step";
import { FavouritesStep } from "@/app/(app)/onboarding/steps/favourites-step";
import { FollowStep } from "@/app/(app)/onboarding/steps/follow-step";
import { SummaryStep } from "@/app/(app)/onboarding/steps/summary-step";
import { MOCK_SPORTS } from "./mock-data";
import { installMockApi, uninstallMockApi } from "./mock-fetch";

installMockApi();

const STEPS = [1, 2, 3, 4] as const;
const SPORT = "football";

export function OnboardingPreview() {
  useEffect(() => {
    installMockApi();
    return () => uninstallMockApi();
  }, []);

  const [activeStep, setActiveStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedSports, setSelectedSports] = useState<string[]>([SPORT]);
  const [clubId, setClubId] = useState<number | null>(1001);
  const [nationalTeamId, setNationalTeamId] = useState<number | null>(2001);
  const [follows, setFollows] = useState<number[]>([1002]);

  const sportsData = { [SPORT]: { clubId, nationalTeamId, follows } };

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-2xl px-4 pb-24 pt-8">
        <div className="mb-6 flex items-center justify-between rounded-lg border bg-muted/40 p-3">
          <span className="text-sm font-medium text-muted-foreground">Onboarding design preview</span>
          <div className="flex gap-1">
            {STEPS.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setActiveStep(n)}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  activeStep === n
                    ? "bg-primary text-primary-foreground"
                    : "bg-background text-foreground hover:bg-accent"
                }`}
              >
                Step {n}
              </button>
            ))}
          </div>
        </div>

        {activeStep === 1 && (
          <SportsStep
            sports={MOCK_SPORTS}
            selected={selectedSports}
            onToggle={(slug) =>
              setSelectedSports((prev) =>
                prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug],
              )
            }
            onNext={() => setActiveStep(2)}
            isSubmitting={false}
          />
        )}

        {activeStep === 2 && (
          <FavouritesStep
            sport={SPORT}
            clubId={clubId}
            nationalTeamId={nationalTeamId}
            onChangeClub={setClubId}
            onChangeNationalTeam={setNationalTeamId}
            onNext={() => setActiveStep(3)}
            onBack={() => setActiveStep(1)}
            isSubmitting={false}
          />
        )}

        {activeStep === 3 && (
          <FollowStep
            sport={SPORT}
            clubId={clubId}
            nationalTeamId={nationalTeamId}
            follows={follows}
            onToggleFollow={(id) =>
              setFollows((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
            }
            onNext={() => setActiveStep(4)}
            onBack={() => setActiveStep(2)}
            isSubmitting={false}
          />
        )}

        {activeStep === 4 && (
          <SummaryStep sportIds={selectedSports} sportsData={sportsData} onFinish={() => {}} isSubmitting={false} />
        )}
      </div>
    </div>
  );
}
