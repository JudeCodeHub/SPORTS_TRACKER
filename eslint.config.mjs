import js from "@eslint/js";
import tseslint from "typescript-eslint";
import eslintConfigPrettier from "eslint-config-prettier";

export default tseslint.config(
  {
    ignores: [
      "**/dist/**",
      "**/build/**",
      "**/node_modules/**",
      "**/.turbo/**",
      "**/.next/**",
      "**/coverage/**",
      "apps/web/src/components/ui/**",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  eslintConfigPrettier,
  {
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
    },
  },
  {
    // apps/web is frontend only: no direct database access or reaching into the API app.
    files: ["apps/web/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            { group: ["drizzle-orm", "drizzle-orm/*"], message: "apps/web is frontend only and must not use drizzle-orm." },
            { group: ["pg"], message: "apps/web is frontend only and must not use pg." },
            { group: ["@sports-tracker/api", "@sports-tracker/api/*"], message: "apps/web must not import from apps/api." },
            { group: ["*/apps/api/*", "**/apps/api/**"], message: "apps/web must not import from apps/api." },
          ],
        },
      ],
    },
  },
);
