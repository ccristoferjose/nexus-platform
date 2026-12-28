import js from "@eslint/js";
import tseslint from "typescript-eslint";

/** Shared rules for plain TypeScript and React library packages. */
export default tseslint.config(
  { ignores: ["node_modules/**", "dist/**", ".turbo/**"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    rules: {
      "@typescript-eslint/consistent-type-imports": "error",
    },
  },
);
