import { Module } from "@nestjs/common";
import { DbModule } from "../db/db.module";
import { AuthModule } from "../auth/auth.module";
import { OnboardingController } from "./onboarding.controller";

@Module({
  imports: [DbModule, AuthModule],
  controllers: [OnboardingController],
})
export class OnboardingModule {}
