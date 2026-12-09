import { relations, sql } from "drizzle-orm";
import {
  pgTable,
  pgEnum,
  text,
  timestamp,
  boolean,
  integer,
  serial,
  index,
  uniqueIndex,
  primaryKey,
} from "drizzle-orm/pg-core";

// --- Better Auth core tables (generated via `@better-auth/cli generate`,
// see apps/api/auth.generate.ts; regenerate there if the auth config changes) ---

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").default(false).notNull(),
  image: text("image"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
  onboardingCompletedAt: timestamp("onboarding_completed_at"),
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [index("session_userId_idx").on(table.userId)],
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index("account_userId_idx").on(table.userId)],
);

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)],
);

export const userRelations = relations(user, ({ many }) => ({
  sessions: many(session),
  accounts: many(account),
}));

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, {
    fields: [session.userId],
    references: [user.id],
  }),
}));

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, {
    fields: [account.userId],
    references: [user.id],
  }),
}));

// --- App tables ---

// "driver"/"constructor"/"player" are reserved for future competitor/player
// favourite entities (F1/MotoGP, tennis/badminton); no table stores them yet.
export const teamKindEnum = pgEnum("team_kind", ["club", "national", "driver", "constructor", "player"]);
export const providerEnum = pgEnum("provider", ["football-data", "static", "api-football"]);

export const sport = pgTable("sport", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  iconUrl: text("icon_url"),
  isActive: boolean("is_active").default(false).notNull(),
});

export const competition = pgTable(
  "competition",
  {
    id: serial("id").primaryKey(),
    sportId: integer("sport_id")
      .notNull()
      .references(() => sport.id),
    provider: providerEnum("provider").notNull(),
    externalId: text("external_id").notNull(),
    name: text("name").notNull(),
    country: text("country"),
    logoUrl: text("logo_url"),
  },
  (table) => [
    uniqueIndex("competition_sportId_provider_externalId_idx").on(
      table.sportId,
      table.provider,
      table.externalId,
    ),
  ],
);

export const team = pgTable(
  "team",
  {
    id: serial("id").primaryKey(),
    sportId: integer("sport_id")
      .notNull()
      .references(() => sport.id),
    competitionId: integer("competition_id").references(() => competition.id),
    provider: providerEnum("provider").notNull(),
    externalId: text("external_id").notNull(),
    name: text("name").notNull(),
    shortName: text("short_name"),
    kind: teamKindEnum("kind").notNull(),
    country: text("country"),
    logoUrl: text("logo_url"),
  },
  (table) => [
    uniqueIndex("team_sportId_provider_externalId_idx").on(
      table.sportId,
      table.provider,
      table.externalId,
    ),
    index("team_sportId_kind_idx").on(table.sportId, table.kind),
  ],
);

export const userSport = pgTable(
  "user_sport",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    sportId: integer("sport_id")
      .notNull()
      .references(() => sport.id),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.sportId] })],
);

export const userTeam = pgTable(
  "user_team",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    teamId: integer("team_id")
      .notNull()
      .references(() => team.id),
    sportId: integer("sport_id")
      .notNull()
      .references(() => sport.id),
    kind: teamKindEnum("kind").notNull(),
    isFavourite: boolean("is_favourite").default(false).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.teamId] }),
    uniqueIndex("user_team_favourite_idx")
      .on(table.userId, table.sportId, table.kind)
      .where(sql`${table.isFavourite} = true`),
  ],
);
