import { BadRequestException, Controller, Get, Inject, Query, UseGuards } from "@nestjs/common";
import { and, eq, ilike, inArray, or } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { sportSlugSchema, teamKindSchema, type TeamDto } from "@sports-tracker/shared";
import { DRIZZLE } from "../db/db.module";
import * as schema from "../db/schema";
import { SessionGuard } from "../auth/session.guard";

const MAX_RESULTS = 50;

@Controller("teams")
@UseGuards(SessionGuard)
export class TeamsController {
  constructor(@Inject(DRIZZLE) private readonly db: NodePgDatabase<typeof schema>) {}

  @Get()
  async getTeams(
    @Query("sport") sportParam?: string,
    @Query("kind") kindParam?: string,
    @Query("competition") competitionParam?: string,
    @Query("q") q?: string,
    // Not in the PRD's route table: lets the frontend resolve a known set of
    // team ids (e.g. a saved favourite or follow) back to full team records
    // for display, without the name search's MAX_RESULTS cap hiding a match
    // that isn't alphabetically within the first 50.
    @Query("ids") idsParam?: string,
  ): Promise<TeamDto[]> {
    const sportResult = sportSlugSchema.safeParse(sportParam);
    if (!sportResult.success) {
      throw new BadRequestException({ message: "Invalid or missing 'sport' query param" });
    }
    const kindResult = teamKindSchema.safeParse(kindParam);
    if (!kindResult.success) {
      throw new BadRequestException({ message: "Invalid or missing 'kind' query param" });
    }

    const [sportRow] = await this.db
      .select()
      .from(schema.sport)
      .where(eq(schema.sport.slug, sportResult.data))
      .limit(1);
    if (!sportRow) {
      throw new BadRequestException({ message: "Unknown sport" });
    }

    const conditions = [eq(schema.team.sportId, sportRow.id), eq(schema.team.kind, kindResult.data)];

    if (competitionParam) {
      const competitionId = Number(competitionParam);
      if (!Number.isInteger(competitionId) || competitionId <= 0) {
        throw new BadRequestException({ message: "Invalid 'competition' query param" });
      }
      conditions.push(eq(schema.team.competitionId, competitionId));
    }

    if (q) {
      const pattern = `%${q}%`;
      conditions.push(or(ilike(schema.team.name, pattern), ilike(schema.team.shortName, pattern))!);
    }

    let idList: number[] | undefined;
    if (idsParam) {
      idList = idsParam
        .split(",")
        .map((id) => Number(id.trim()))
        .filter((id) => Number.isInteger(id) && id > 0);
      if (idList.length === 0) {
        return [];
      }
      conditions.push(inArray(schema.team.id, idList));
    }

    const rows = await this.db
      .select({
        id: schema.team.id,
        sportId: schema.team.sportId,
        competitionId: schema.team.competitionId,
        competitionName: schema.competition.name,
        name: schema.team.name,
        shortName: schema.team.shortName,
        kind: schema.team.kind,
        country: schema.team.country,
        logoUrl: schema.team.logoUrl,
      })
      .from(schema.team)
      .leftJoin(schema.competition, eq(schema.team.competitionId, schema.competition.id))
      .where(and(...conditions))
      .orderBy(schema.team.name)
      .limit(idList ? idList.length : MAX_RESULTS);

    return rows;
  }
}
