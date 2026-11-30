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
    "build/**",
    "next-env.d.ts",
  ]),
  {
    // These components hydrate browser-only state (online status, standalone
    // display mode, push permission, storage listing) on mount. Synchronising
    // that state in an effect is the intended pattern here, so the
    // cascading-render rule is relaxed for these files only.
    files: [
      "src/components/pwa/pwa-provider.tsx",
      "src/components/admin/push-settings.tsx",
      "src/components/admin/media-manager.tsx",
      "src/app/quote/form.tsx",
    ],
    rules: {
      "react-hooks/set-state-in-effect": "off",
    },
  },
]);

export default eslintConfig;
