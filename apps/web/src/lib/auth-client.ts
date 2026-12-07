import { createAuthClient } from "better-auth/react";
import { emailOTPClient, inferAdditionalFields } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  // Same-origin: Next.js rewrites /api/* to the API, so no baseURL is needed here.
  plugins: [
    emailOTPClient(),
    inferAdditionalFields({
      user: {
        onboardingCompletedAt: { type: "date", required: false },
      },
    }),
  ],
});

export const { signIn, signOut, useSession } = authClient;
