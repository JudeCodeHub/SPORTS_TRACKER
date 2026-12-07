import { Controller, Get, Inject, NotFoundException, Post, Req, UseGuards } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { eq } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { DRIZZLE } from "../db/db.module";
import * as schema from "../db/schema";
import type { Env } from "../config/env.validation";
import { SessionGuard, type AuthenticatedRequest } from "../auth/session.guard";

@Controller("onboarding")
@UseGuards(SessionGuard)
export class OnboardingController {
  constructor(
    @Inject(DRIZZLE) private readonly db: NodePgDatabase<typeof schema>,
    private readonly config: ConfigService<Env, true>,
  ) {}

  @Get()
  getOnboarding() {
    return { status: "not-implemented" };
  }

  // Dev-only: lets the onboarding/route guards be exercised end to end before the
  // real onboarding flow exists. Unreachable in production (404).
  @Post("dev-complete")
  async devComplete(@Req() req: AuthenticatedRequest) {
    if (this.config.get("NODE_ENV", { infer: true }) === "production") {
      throw new NotFoundException();
    }

    await this.db
      .update(schema.user)
      .set({ onboardingCompletedAt: new Date() })
      .where(eq(schema.user.id, req.user.id));

    return { onboardingCompletedAt: new Date().toISOString() };
  }
}
