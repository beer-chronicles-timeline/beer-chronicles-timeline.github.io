import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "output/**", // Generated review artifacts, not application source.
    "build/**",
    "public/maplibre/**",
    "social/**", // Separate social tools and their generated/vendor files.
    "audits/**", // Ignored local evidence and historical code copies.
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
