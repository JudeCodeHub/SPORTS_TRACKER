import { Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { DbModule, DRIZZLE } from "../db/db.module";
import { MailModule } from "../mail/mail.module";
import { MailService } from "../mail/mail.service";
import type { Env } from "../config/env.validation";
import type * as schema from "../db/schema";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { createAuth } from "./auth";
import { AuthController } from "./auth.controller";
import { SessionGuard } from "./session.guard";
import { AUTH } from "./auth.tokens";

export { AUTH };

@Module({
  imports: [DbModule, MailModule],
  controllers: [AuthController],
  providers: [
    {
      provide: AUTH,
      inject: [DRIZZLE, ConfigService, MailService],
      useFactory: (db: NodePgDatabase<typeof schema>, config: ConfigService<Env, true>, mailService: MailService) =>
        createAuth({
          db,
          secret: config.get("BETTER_AUTH_SECRET", { infer: true }),
          baseURL: config.get("BETTER_AUTH_URL", { infer: true }),
          webOrigin: config.get("WEB_ORIGIN", { infer: true }),
          googleClientId: config.get("GOOGLE_CLIENT_ID", { infer: true }),
          googleClientSecret: config.get("GOOGLE_CLIENT_SECRET", { infer: true }),
          mailService,
        }),
    },
    SessionGuard,
  ],
  exports: [AUTH, SessionGuard],
})
export class AuthModule {}
