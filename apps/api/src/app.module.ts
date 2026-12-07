import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { AppController } from "./app.controller";
import { HealthService } from "./app.service";
import { validateEnv } from "./config/env.validation";
import { AuthModule } from "./auth/auth.module";
import { SportsModule } from "./sports/sports.module";
import { TeamsModule } from "./teams/teams.module";
import { OnboardingModule } from "./onboarding/onboarding.module";
import { DbModule } from "./db/db.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnv,
    }),
    AuthModule,
    SportsModule,
    TeamsModule,
    OnboardingModule,
    DbModule,
  ],
  controllers: [AppController],
  providers: [HealthService],
})
export class AppModule {}
