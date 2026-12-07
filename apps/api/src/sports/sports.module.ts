import { Module } from "@nestjs/common";
import { DbModule } from "../db/db.module";
import { SportsController } from "./sports.controller";

@Module({
  imports: [DbModule],
  controllers: [SportsController],
})
export class SportsModule {}
