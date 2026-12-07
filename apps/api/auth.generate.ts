// Used only by `@better-auth/cli generate` to produce apps/api/src/db/schema.ts.
// Not imported by the running app — auth routes and providers are wired in Step 3.
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { drizzle } from "drizzle-orm/node-postgres";

const db = drizzle(process.env.DATABASE_URL ?? "postgresql://localhost:5432/placeholder");

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg" }),
  user: {
    additionalFields: {
      onboardingCompletedAt: {
        type: "date",
        required: false,
      },
    },
  },
});
