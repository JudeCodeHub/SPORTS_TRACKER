import { Module } from "@nestjs/common";
import { DbModule } from "../db/db.module";
import { AuthModule } from "../auth/auth.module";
import { TeamsController } from "./teams.controller";

@Module({
  imports: [DbModule, AuthModule],
  controllers: [TeamsController],
})
export class TeamsModule {}
