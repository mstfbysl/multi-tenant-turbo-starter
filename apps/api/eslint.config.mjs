import nestjsConfig from "@mts/eslint-config/nestjs";

export default [
  ...nestjsConfig,
  {
    ignores: ["dist/**", "eslint.config.mjs"],
  },
];
