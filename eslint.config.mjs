import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";
import tseslint from "typescript-eslint";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  ...tseslint.configs.strict,
  ...tseslint.configs.stylistic,
  prettier,
  {
    rules: {
      "@typescript-eslint/consistent-type-definitions": ["error", "type"],
      "@typescript-eslint/consistent-type-imports": ["error", { fixStyle: "inline-type-imports" }],
      complexity: ["error", 20],
      "max-lines": ["error", { max: 400, skipBlankLines: true, skipComments: true }],
      "max-lines-per-function": ["error", { max: 150, skipBlankLines: true, skipComments: true }],
      "import/no-cycle": "error",
      // "./x" in the same folder or below, "@/x" everywhere else. Styles are Tailwind classes, never a CSS import
      "no-restricted-imports": ["error", { patterns: ["../*", "*.css"] }],
      "import/no-duplicates": ["error", { "prefer-inline": true }],
      "import/order": [
        "error",
        {
          groups: ["builtin", "external", "internal", ["parent", "sibling", "index"]],
          "newlines-between": "always",
          alphabetize: { order: "asc" },
        },
      ],
      // One-way dependencies: extension → features → shared code, and app → features → shared code
      "import/no-restricted-paths": [
        "error",
        {
          zones: [
            { target: "./src/features", from: "./src/app" },
            { target: "./src", from: "./extension" },
            { target: "./extension", from: ["./src/app", "./src/db"] },
            {
              target: ["./src/components", "./src/lib", "./src/db", "./src/config"],
              from: ["./src/app", "./src/features"],
            },
          ],
        },
      ],
    },
  },
  {
    // The only file that loads the global stylesheet
    files: ["src/app/layout.tsx"],
    rules: { "no-restricted-imports": ["error", { patterns: ["../*"] }] },
  },
  {
    files: ["**/*.test.{js,ts,tsx}"],
    rules: { "max-lines": "off", "max-lines-per-function": "off" },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "extension/dist/**",
    "next-env.d.ts",
    ".claude/**",
  ]),
]);
