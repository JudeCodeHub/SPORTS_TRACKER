import { Module } from "@nestjs/common";
import { DbModule } from "../db/db.module";
import { AuthModule } from "../auth/auth.module";
import { OnboardingController } from "./onboarding.controller";
import { OnboardingService } from "./onboarding.service";

@Module({
  imports: [DbModule, AuthModule],
  controllers: [OnboardingController],
  providers: [OnboardingService],
})
export class OnboardingModule {}
