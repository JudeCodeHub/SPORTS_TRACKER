import { Controller, Get, Inject } from "@nestjs/common";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import type { SportDto } from "@sports-tracker/shared";
import { DRIZZLE } from "../db/db.module";
import * as schema from "../db/schema";

@Controller("sports")
export class SportsController {
  constructor(@Inject(DRIZZLE) private readonly db: NodePgDatabase<typeof schema>) {}

  @Get()
  async getSports(): Promise<SportDto[]> {
    const sports = await this.db.select().from(schema.sport).orderBy(schema.sport.id);
    return sports.map((s) => ({
      id: s.id,
      slug: s.slug,
      name: s.name,
      iconUrl: s.iconUrl,
      isActive: s.isActive,
    }));
  }
}
