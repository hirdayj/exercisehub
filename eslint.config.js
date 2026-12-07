import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["node_modules", ".wrangler", "worker-configuration.d.ts", "migrations", ".claude", "public/vendor"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  // The site's own script runs in the browser, with Leaflet (L) and Google Maps loaded globally.
  {
    files: ["public/js/**/*.js"],
    languageOptions: { sourceType: "script", globals: { ...globals.browser, L: "readonly", google: "readonly" } },
  },
  { files: ["scripts/**/*.mjs"], languageOptions: { globals: globals.node } },
  {
    files: ["scripts/**/*.cjs"],
    languageOptions: { sourceType: "commonjs", globals: { ...globals.node, ...globals.browser } },
    rules: { "@typescript-eslint/no-require-imports": "off" },
  },
);
