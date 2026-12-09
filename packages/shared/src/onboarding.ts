import { z } from "zod";

// Sport identifiers are the stable `sport.slug` values, not the numeric id —
// slugs read better in URLs (`/api/onboarding/football/favourites`) and don't
// require the frontend to know a sport's numeric id just to name it.
export const sportSlugSchema = z.enum([
  "football",
  "cricket",
  "f1",
  "motogp",
  "tennis",
  "badminton",
  "basketball",
]);

export type SportSlug = z.infer<typeof sportSlugSchema>;

// "driver"/"constructor"/"player" aren't teams, but share this column/union so a
// future generalized favourite-entity table can discriminate on the same kind
// values as club/national -- see apps/api/src/db/schema.ts's teamKindEnum.
export const teamKindSchema = z.enum(["club", "national", "driver", "constructor", "player"]);
export type TeamKind = z.infer<typeof teamKindSchema>;

export const sportsSelectionSchema = z.object({
  sportIds: z.array(sportSlugSchema).min(1, "Select at least one sport"),
});
export type SportsSelectionInput = z.infer<typeof sportsSelectionSchema>;

export const favouritesSchema = z.object({
  clubId: z.coerce.number().int().positive(),
  nationalTeamId: z.coerce.number().int().positive(),
});
export type FavouritesInput = z.infer<typeof favouritesSchema>;

// Team ids are the numeric `team.id` primary key, not a string — teams have no
// other stable single-column identifier (externalId is only unique per sport
// + provider), and this keeps the wire format consistent with clubId/nationalTeamId.
export const followsSchema = z.object({
  teamIds: z.array(z.coerce.number().int().positive()),
});
export type FollowsInput = z.infer<typeof followsSchema>;

export interface SportDto {
  id: number;
  slug: string;
  name: string;
  iconUrl: string | null;
  isActive: boolean;
}

export interface TeamDto {
  id: number;
  sportId: number;
  competitionId: number | null;
  competitionName: string | null;
  name: string;
  shortName: string | null;
  kind: TeamKind;
  country: string | null;
  logoUrl: string | null;
}

export interface SportFavourites {
  clubId: number | null;
  nationalTeamId: number | null;
}

export interface OnboardingStateDto {
  sports: string[];
  favourites: Record<string, SportFavourites>;
  follows: Record<string, number[]>;
  currentStep: number;
}
