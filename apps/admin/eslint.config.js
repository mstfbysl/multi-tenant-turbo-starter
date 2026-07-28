import viteReactConfig from "@mts/eslint-config/vite-react";

export default [
  ...viteReactConfig,
  {
    ignores: ["dist/**", "eslint.config.js"],
  },
];
