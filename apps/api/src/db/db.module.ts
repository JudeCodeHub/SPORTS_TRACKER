import { Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

export const DRIZZLE = Symbol("DRIZZLE");

@Module({
  providers: [
    {
      provide: DRIZZLE,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const databaseUrl = config.get<string>("DATABASE_URL");
        if (!databaseUrl) {
          return null;
        }
        return drizzle(new Pool({ connectionString: databaseUrl }), { schema });
      },
    },
  ],
  exports: [DRIZZLE],
})
export class DbModule {}
