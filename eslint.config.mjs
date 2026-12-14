import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  // The design export is reference material only: never linted or built.
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "design/**", "public/**"]),
]);
