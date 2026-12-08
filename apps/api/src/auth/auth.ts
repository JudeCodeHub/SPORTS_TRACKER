import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import * as schema from "../db/schema";
import type { MailService } from "../mail/mail.service";

const RESEND_COOLDOWN_MS = 60_000;
const MAX_CODES_PER_HOUR = 5;
const HOUR_MS = 60 * 60 * 1000;

// In-memory, per-process rate limiting. Fine for a single API instance;
// a horizontally-scaled deployment would need a shared store (e.g. Redis) instead.
const sendHistoryByEmail = new Map<string, number[]>();

export interface CreateAuthOptions {
  db: NodePgDatabase<typeof schema>;
  secret: string;
  baseURL: string;
  webOrigin: string;
  googleClientId?: string;
  googleClientSecret?: string;
  mailService: MailService;
}

// better-auth ships ESM-only; these imports are dynamic so `tsc` (module: Node16,
// targeting a CommonJS file) doesn't flag a `require()` of an ESM module — Node's
// own require(esm) support would handle it fine either way, but this keeps tsc clean.
export async function createAuth(options: CreateAuthOptions) {
  const { betterAuth } = await import("better-auth");
  const { drizzleAdapter } = await import("better-auth/adapters/drizzle");
  const { emailOTP } = await import("better-auth/plugins");
  const { APIError, createAuthMiddleware } = await import("better-auth/api");

  function enforceEmailSendRateLimit(email: string): void {
    const now = Date.now();
    const history = (sendHistoryByEmail.get(email) ?? []).filter((t) => now - t < HOUR_MS);

    const lastSentAt = history[history.length - 1];
    if (lastSentAt !== undefined && now - lastSentAt < RESEND_COOLDOWN_MS) {
      throw new APIError("TOO_MANY_REQUESTS", {
        code: "RESEND_COOLDOWN",
        message: "Too many codes sent. Try again in a few minutes.",
      });
    }
    if (history.length >= MAX_CODES_PER_HOUR) {
      throw new APIError("TOO_MANY_REQUESTS", {
        code: "RATE_LIMITED",
        message: "Too many codes sent. Try again in a few minutes.",
      });
    }

    history.push(now);
    sendHistoryByEmail.set(email, history);
  }

  const { db, secret, baseURL, webOrigin, googleClientId, googleClientSecret, mailService } = options;

  return betterAuth({
    database: drizzleAdapter(db, { provider: "pg", schema }),
    secret,
    baseURL,
    trustedOrigins: [webOrigin],
    session: {
      expiresIn: 60 * 60 * 24 * 30, // 30 days
      updateAge: 60 * 60 * 24, // refreshed daily on activity
    },
    advanced: {
      useSecureCookies: process.env.NODE_ENV === "production",
    },
    user: {
      additionalFields: {
        onboardingCompletedAt: {
          type: "date",
          required: false,
          input: false,
        },
      },
    },
    account: {
      accountLinking: {
        enabled: true,
        trustedProviders: ["google"],
      },
    },
    socialProviders:
      googleClientId && googleClientSecret
        ? {
            google: {
              clientId: googleClientId,
              clientSecret: googleClientSecret,
            },
          }
        : undefined,
    plugins: [
      emailOTP({
        otpLength: 6,
        expiresIn: 600, // 10 minutes
        allowedAttempts: 5,
        async sendVerificationOTP({ email, otp, type }) {
          if (type === "sign-in") {
            await mailService.sendSignInCode(email, otp);
          }
        },
      }),
    ],
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        if (ctx.path === "/email-otp/send-verification-otp" && ctx.body?.type === "sign-in") {
          const email = (ctx.body.email as string).toLowerCase();

          // The email-OTP flow is shared by both the sign-in and sign-up pages (it's the
          // same "type: sign-in" OTP purpose either way); the client tells us which page it
          // came from via `intent` so sign-in can reject unregistered emails instead of
          // silently registering a new account for them.
          if (ctx.body.intent === "sign-in") {
            const user = await ctx.context.internalAdapter.findUserByEmail(email);
            if (!user) {
              throw new APIError("BAD_REQUEST", {
                code: "NO_ACCOUNT_FOUND",
                message: "No account found with that email. Try creating one instead.",
              });
            }
          }

          enforceEmailSendRateLimit(email);
        }
      }),
    },
  });
}

export type Auth = Awaited<ReturnType<typeof createAuth>>;
