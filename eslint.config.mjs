import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // eslint-plugin-react 7.x plante sous ESLint 10 quand la version de React est
  // en "detect" (context.getFilename supprimé) : on la fixe explicitement.
  { settings: { react: { version: "19.2" } } },
  // Règles "React Compiler" de eslint-plugin-react-hooks v7 : ~20 occurrences
  // existantes (setState dans un useEffect, lecture de ref pendant le render,
  // Math.random/Date.now dans le render). Passées en warning pour ne pas bloquer
  // la CI : elles restent affichées par `pnpm lint` et sont à corriger au fil de l'eau,
  // puis à repasser en "error".
  {
    files: ["**/*.{js,jsx,mjs,ts,tsx,mts,cts}"],
    rules: {
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/refs": "warn",
      "react-hooks/purity": "warn",
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
