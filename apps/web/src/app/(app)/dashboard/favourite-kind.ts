import type { SportSlug } from "@sports-tracker/shared";

export type FavouriteKind = "team" | "competitor" | "player";

// Which drill-down shape the sidebar's lower group uses per sport -- same
// classification onboarding used (team/competitor/player), recreated here
// since the onboarding UI that originally owned it was removed.
export const FAVOURITE_KIND_BY_SPORT: Record<SportSlug, FavouriteKind> = {
  football: "team",
  cricket: "team",
  basketball: "team",
  f1: "competitor",
  motogp: "competitor",
  tennis: "player",
  badminton: "player",
};
