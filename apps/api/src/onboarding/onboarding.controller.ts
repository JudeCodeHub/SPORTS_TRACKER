import { Body, Controller, Get, Param, Post, Put, Req, UseGuards } from "@nestjs/common";
import { favouritesSchema, followsSchema, sportsSelectionSchema } from "@sports-tracker/shared";
import { SessionGuard, type AuthenticatedRequest } from "../auth/session.guard";
import { ZodValidationPipe } from "../common/zod-validation.pipe";
import { OnboardingService } from "./onboarding.service";

@Controller("onboarding")
@UseGuards(SessionGuard)
export class OnboardingController {
  constructor(private readonly onboardingService: OnboardingService) {}

  @Get()
  getOnboarding(@Req() req: AuthenticatedRequest) {
    return this.onboardingService.getState(req.user.id);
  }

  @Put("sports")
  setSports(
    @Req() req: AuthenticatedRequest,
    @Body(new ZodValidationPipe(sportsSelectionSchema)) body: { sportIds: string[] },
  ) {
    return this.onboardingService.setSports(req.user.id, body.sportIds);
  }

  @Put(":sport/favourites")
  setFavourites(
    @Req() req: AuthenticatedRequest,
    @Param("sport") sport: string,
    @Body(new ZodValidationPipe(favouritesSchema)) body: { clubId: number; nationalTeamId: number },
  ) {
    return this.onboardingService.setFavourites(req.user.id, sport, body);
  }

  @Put(":sport/follows")
  setFollows(
    @Req() req: AuthenticatedRequest,
    @Param("sport") sport: string,
    @Body(new ZodValidationPipe(followsSchema)) body: { teamIds: number[] },
  ) {
    return this.onboardingService.setFollows(req.user.id, sport, body);
  }

  @Post("complete")
  complete(@Req() req: AuthenticatedRequest) {
    return this.onboardingService.complete(req.user.id);
  }
}
