import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Frontières des modules : seul @/modules/<nom> est importable.
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/modules/*/**"],
              message:
                "Importez uniquement l'API publique d'un module : @/modules/<nom>.",
            },
          ],
        },
      ],
    },
  },
  {
    // Le module de calcul reste pur : testable sans base, sans React, sans Next.
    files: ["src/modules/calculations/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/*", "next", "next/*", "react", "react/*", "react-dom", "@supabase/*", "server-only"],
              message: "Le module de calcul n'importe que ses propres fichiers (et node: dans les tests).",
            },
          ],
        },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
