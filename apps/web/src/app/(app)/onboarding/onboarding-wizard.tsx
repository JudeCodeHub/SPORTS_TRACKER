"use client";

import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  ApiError,
  getOnboarding,
  getSports,
  postOnboardingComplete,
  putOnboardingFavourites,
  putOnboardingFollows,
  putOnboardingSports,
} from "@/lib/api";
import { ProgressBar } from "./progress-bar";
import { SportsStep } from "./steps/sports-step";
import { FavouritesStep } from "./steps/favourites-step";
import { FollowStep } from "./steps/follow-step";
import { SummaryStep } from "./steps/summary-step";

interface SportWizardState {
  clubId: number | null;
  nationalTeamId: number | null;
  follows: number[];
}

const TOTAL_STEPS = 4;

function errorMessageFor(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  return "Something went wrong. Please try again.";
}

export function OnboardingWizard() {
  const hydrated = useRef(false);

  const [step, setStep] = useState(1);
  const [sportIds, setSportIds] = useState<string[]>([]);
  const [sportsData, setSportsData] = useState<Record<string, SportWizardState>>({});
  const [activeSportIndex, setActiveSportIndex] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const sportsQuery = useQuery({ queryKey: ["sports"], queryFn: getSports });
  const onboardingQuery = useQuery({ queryKey: ["onboarding"], queryFn: getOnboarding });

  useEffect(() => {
    if (hydrated.current || !onboardingQuery.data) return;
    hydrated.current = true;

    const data = onboardingQuery.data;
    setSportIds(data.sports);

    const nextSportsData: Record<string, SportWizardState> = {};
    for (const slug of data.sports) {
      nextSportsData[slug] = {
        clubId: data.favourites[slug]?.clubId ?? null,
        nationalTeamId: data.favourites[slug]?.nationalTeamId ?? null,
        follows: data.follows[slug] ?? [],
      };
    }
    setSportsData(nextSportsData);

    // Resume on the first sport still missing a favourite, so a multi-sport
    // onboarding (future phases) lands on the right sport, not always the first.
    const firstIncompleteIndex = data.sports.findIndex((slug) => {
      const fav = data.favourites[slug];
      return !fav?.clubId || !fav?.nationalTeamId;
    });
    setActiveSportIndex(firstIncompleteIndex === -1 ? 0 : firstIncompleteIndex);
    setStep(data.currentStep);
  }, [onboardingQuery.data]);

  function ensureSportEntry(slug: string): void {
    setSportsData((prev) => (prev[slug] ? prev : { ...prev, [slug]: { clubId: null, nationalTeamId: null, follows: [] } }));
  }

  const sportsMutation = useMutation({
    mutationFn: (ids: string[]) => putOnboardingSports(ids),
    onSuccess: (result) => {
      setErrorMessage(null);
      for (const slug of result.sports) ensureSportEntry(slug);
      setActiveSportIndex(0);
      setStep(2);
    },
    onError: (error) => setErrorMessage(errorMessageFor(error)),
  });

  const favouritesMutation = useMutation({
    mutationFn: (vars: { sport: string; clubId: number; nationalTeamId: number }) =>
      putOnboardingFavourites(vars.sport, vars.clubId, vars.nationalTeamId),
    onSuccess: () => {
      setErrorMessage(null);
      setStep(3);
    },
    onError: (error) => setErrorMessage(errorMessageFor(error)),
  });

  const followsMutation = useMutation({
    mutationFn: (vars: { sport: string; teamIds: number[] }) => putOnboardingFollows(vars.sport, vars.teamIds),
    onSuccess: () => {
      setErrorMessage(null);
      const isLastSport = activeSportIndex >= sportIds.length - 1;
      if (isLastSport) {
        setStep(4);
      } else {
        setActiveSportIndex((i) => i + 1);
        setStep(2);
      }
    },
    onError: (error) => setErrorMessage(errorMessageFor(error)),
  });

  const completeMutation = useMutation({
    mutationFn: postOnboardingComplete,
    onSuccess: () => {
      window.location.href = "/dashboard";
    },
    onError: (error) => setErrorMessage(errorMessageFor(error)),
  });

  if (sportsQuery.isLoading || onboardingQuery.isLoading) {
    return (
      <div className="marketing-dark flex min-h-screen items-center justify-center bg-background text-muted-foreground">
        Loading…
      </div>
    );
  }

  const activeSport = sportIds[activeSportIndex];
  const activeSportData = activeSport ? sportsData[activeSport] : undefined;

  return (
    <div className="marketing-dark relative min-h-screen overflow-hidden bg-background">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background: "radial-gradient(ellipse 700px 420px at 50% 0%, rgba(241,17,30,0.08), transparent 70%)",
        }}
      />

      <div className="relative mx-auto flex max-w-xl flex-col px-4 pt-8 pb-28 sm:px-6">
        <ProgressBar step={step} totalSteps={TOTAL_STEPS} />

        {errorMessage && (
          <p
            role="alert"
            className="mt-4 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {errorMessage}
          </p>
        )}

        <div className="mt-6 flex-1">
        {step === 1 && (
          <SportsStep
            sports={sportsQuery.data ?? []}
            onSelectSport={(slug) => {
              const nextIds = sportIds.includes(slug) ? sportIds : [...sportIds, slug];
              setSportIds(nextIds);
              sportsMutation.mutate(nextIds);
            }}
            isSubmitting={sportsMutation.isPending}
          />
        )}

        {step === 2 && activeSport && (
          <FavouritesStep
            sport={activeSport}
            clubId={activeSportData?.clubId ?? null}
            nationalTeamId={activeSportData?.nationalTeamId ?? null}
            onChangeClub={(teamId) =>
              setSportsData((prev) => ({
                ...prev,
                [activeSport]: { ...(prev[activeSport] ?? { clubId: null, nationalTeamId: null, follows: [] }), clubId: teamId },
              }))
            }
            onChangeNationalTeam={(teamId) =>
              setSportsData((prev) => ({
                ...prev,
                [activeSport]: {
                  ...(prev[activeSport] ?? { clubId: null, nationalTeamId: null, follows: [] }),
                  nationalTeamId: teamId,
                },
              }))
            }
            onNext={() => {
              const data = activeSportData;
              if (!data?.clubId || !data?.nationalTeamId) return;
              favouritesMutation.mutate({ sport: activeSport, clubId: data.clubId, nationalTeamId: data.nationalTeamId });
            }}
            onBack={() => setStep(1)}
            isSubmitting={favouritesMutation.isPending}
          />
        )}

        {step === 3 && activeSport && (
          <FollowStep
            sport={activeSport}
            clubId={activeSportData?.clubId ?? null}
            nationalTeamId={activeSportData?.nationalTeamId ?? null}
            follows={activeSportData?.follows ?? []}
            onToggleFollow={(teamId) =>
              setSportsData((prev) => {
                const current = prev[activeSport] ?? { clubId: null, nationalTeamId: null, follows: [] };
                const follows = current.follows.includes(teamId)
                  ? current.follows.filter((id) => id !== teamId)
                  : [...current.follows, teamId];
                return { ...prev, [activeSport]: { ...current, follows } };
              })
            }
            onNext={() => followsMutation.mutate({ sport: activeSport, teamIds: activeSportData?.follows ?? [] })}
            onBack={() => setStep(2)}
            isSubmitting={followsMutation.isPending}
          />
        )}

        {step === 4 && (
          <SummaryStep
            sportIds={sportIds}
            sportsData={sportsData}
            onFinish={() => completeMutation.mutate()}
            isSubmitting={completeMutation.isPending}
          />
        )}
        </div>
      </div>
    </div>
  );
}
