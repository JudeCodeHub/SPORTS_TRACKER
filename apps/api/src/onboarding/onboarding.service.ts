import { BadRequestException, Inject, Injectable, UnprocessableEntityException } from "@nestjs/common";
import { and, eq, inArray, sql } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import type { FavouritesInput, FollowsInput, OnboardingStateDto, SportFavourites } from "@sports-tracker/shared";
import { DRIZZLE } from "../db/db.module";
import * as schema from "../db/schema";

@Injectable()
export class OnboardingService {
  constructor(@Inject(DRIZZLE) private readonly db: NodePgDatabase<typeof schema>) {}

  private async getSportBySlug(slug: string) {
    const [sport] = await this.db.select().from(schema.sport).where(eq(schema.sport.slug, slug)).limit(1);
    if (!sport) {
      throw new BadRequestException({ message: `Unknown sport '${slug}'` });
    }
    return sport;
  }

  async getState(userId: string): Promise<OnboardingStateDto> {
    const userSports = await this.db
      .select({ slug: schema.sport.slug })
      .from(schema.userSport)
      .innerJoin(schema.sport, eq(schema.userSport.sportId, schema.sport.id))
      .where(eq(schema.userSport.userId, userId));

    const sports = userSports.map((row) => row.slug);

    const teamRows = await this.db
      .select({
        teamId: schema.userTeam.teamId,
        sportSlug: schema.sport.slug,
        kind: schema.userTeam.kind,
        isFavourite: schema.userTeam.isFavourite,
      })
      .from(schema.userTeam)
      .innerJoin(schema.sport, eq(schema.userTeam.sportId, schema.sport.id))
      .where(eq(schema.userTeam.userId, userId));

    const favourites: Record<string, SportFavourites> = {};
    const follows: Record<string, number[]> = {};

    for (const sportSlug of sports) {
      favourites[sportSlug] = { clubId: null, nationalTeamId: null };
      follows[sportSlug] = [];
    }

    for (const row of teamRows) {
      favourites[row.sportSlug] ??= { clubId: null, nationalTeamId: null };
      follows[row.sportSlug] ??= [];
      const fav = favourites[row.sportSlug]!;
      const sportFollows = follows[row.sportSlug]!;

      if (row.isFavourite) {
        if (row.kind === "club") {
          fav.clubId = row.teamId;
        } else {
          fav.nationalTeamId = row.teamId;
        }
      } else {
        sportFollows.push(row.teamId);
      }
    }

    let currentStep = 1;
    if (sports.length > 0) {
      const sportMissingFavourite = sports.find((slug) => {
        const fav = favourites[slug];
        return !fav || !fav.clubId || !fav.nationalTeamId;
      });
      currentStep = sportMissingFavourite ? 2 : 3;
    }

    return { sports, favourites, follows, currentStep };
  }

  async setSports(userId: string, sportIds: string[]): Promise<{ sports: string[] }> {
    const sportRows = await this.db.select().from(schema.sport).where(inArray(schema.sport.slug, sportIds));

    const foundSlugs = new Set(sportRows.map((s) => s.slug));
    const missing = sportIds.filter((slug) => !foundSlugs.has(slug));
    if (missing.length > 0) {
      throw new BadRequestException({ message: `Unknown sport(s): ${missing.join(", ")}` });
    }
    const inactive = sportRows.filter((s) => !s.isActive);
    if (inactive.length > 0) {
      throw new BadRequestException({
        message: `Sport(s) not yet available: ${inactive.map((s) => s.slug).join(", ")}`,
      });
    }

    const sportIdValues = sportRows.map((s) => s.id);

    await this.db.transaction(async (tx) => {
      await tx.delete(schema.userSport).where(eq(schema.userSport.userId, userId));

      if (sportIdValues.length > 0) {
        await tx
          .insert(schema.userSport)
          .values(sportIdValues.map((sportId) => ({ userId, sportId })))
          .onConflictDoNothing();
      }
    });

    return { sports: sportRows.map((s) => s.slug) };
  }

  async setFavourites(userId: string, sportSlug: string, body: FavouritesInput): Promise<SportFavourites> {
    const sport = await this.getSportBySlug(sportSlug);

    const setSingleFavourite = async (
      tx: Parameters<Parameters<NodePgDatabase<typeof schema>["transaction"]>[0]>[0],
      kind: "club" | "national",
      teamId: number,
    ) => {
      const [team] = await tx.select().from(schema.team).where(eq(schema.team.id, teamId)).limit(1);
      if (!team || team.sportId !== sport.id || team.kind !== kind) {
        throw new BadRequestException({ message: `Invalid ${kind} team id` });
      }

      // If this team is already a non-favourite follow row for this user, drop it
      // first so the upsert below can't collide with the (userId, teamId) primary
      // key when promoting an already-followed team to favourite.
      await tx
        .delete(schema.userTeam)
        .where(
          and(
            eq(schema.userTeam.userId, userId),
            eq(schema.userTeam.teamId, teamId),
            eq(schema.userTeam.isFavourite, false),
          ),
        );

      // Changing your mind during onboarding (e.g. Back -> pick a different club)
      // must be allowed: upsert on the partial unique index so there's still at
      // most one favourite row per user+sport+kind, replacing its teamId instead
      // of rejecting the change.
      await tx
        .insert(schema.userTeam)
        .values({ userId, teamId, sportId: sport.id, kind, isFavourite: true })
        .onConflictDoUpdate({
          target: [schema.userTeam.userId, schema.userTeam.sportId, schema.userTeam.kind],
          targetWhere: sql`${schema.userTeam.isFavourite} = true`,
          set: { teamId, isFavourite: true },
        });
    };

    await this.db.transaction(async (tx) => {
      await setSingleFavourite(tx, "club", body.clubId);
      await setSingleFavourite(tx, "national", body.nationalTeamId);
    });

    return { clubId: body.clubId, nationalTeamId: body.nationalTeamId };
  }

  async setFollows(userId: string, sportSlug: string, body: FollowsInput): Promise<{ teamIds: number[] }> {
    const sport = await this.getSportBySlug(sportSlug);

    const favouriteRows = await this.db
      .select({ teamId: schema.userTeam.teamId })
      .from(schema.userTeam)
      .where(
        and(
          eq(schema.userTeam.userId, userId),
          eq(schema.userTeam.sportId, sport.id),
          eq(schema.userTeam.isFavourite, true),
        ),
      );
    const favouriteIds = new Set(favouriteRows.map((r) => r.teamId));

    const requestedIds = body.teamIds.filter((id) => !favouriteIds.has(id));

    const teamRows =
      requestedIds.length > 0
        ? await this.db.select().from(schema.team).where(inArray(schema.team.id, requestedIds))
        : [];
    const foundIds = new Set(teamRows.map((t) => t.id));
    const invalid = requestedIds.filter((id) => !foundIds.has(id));
    if (invalid.length > 0) {
      throw new BadRequestException({ message: `Invalid team id(s): ${invalid.join(", ")}` });
    }
    const mismatched = teamRows.filter((t) => t.sportId !== sport.id);
    if (mismatched.length > 0) {
      throw new BadRequestException({ message: "Team(s) do not belong to this sport" });
    }

    await this.db.transaction(async (tx) => {
      await tx
        .delete(schema.userTeam)
        .where(
          and(
            eq(schema.userTeam.userId, userId),
            eq(schema.userTeam.sportId, sport.id),
            eq(schema.userTeam.isFavourite, false),
          ),
        );

      if (teamRows.length > 0) {
        await tx
          .insert(schema.userTeam)
          .values(
            teamRows.map((t) => ({
              userId,
              teamId: t.id,
              sportId: sport.id,
              kind: t.kind,
              isFavourite: false,
            })),
          )
          .onConflictDoUpdate({
            target: [schema.userTeam.userId, schema.userTeam.teamId],
            set: { isFavourite: false },
          });
      }
    });

    return { teamIds: requestedIds };
  }

  async complete(userId: string): Promise<{ onboardingCompletedAt: string }> {
    const state = await this.getState(userId);

    const missing = state.sports.filter((slug) => {
      const fav = state.favourites[slug];
      return !fav || !fav.clubId || !fav.nationalTeamId;
    });

    if (missing.length > 0) {
      throw new UnprocessableEntityException({
        message: "Finish selecting favourites before completing onboarding",
        sports: missing,
      });
    }

    const completedAt = new Date();
    await this.db.update(schema.user).set({ onboardingCompletedAt: completedAt }).where(eq(schema.user.id, userId));

    return { onboardingCompletedAt: completedAt.toISOString() };
  }
}
