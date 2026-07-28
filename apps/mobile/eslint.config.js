import reactNativeConfig from "@mts/eslint-config/react-native";

export default [
  ...reactNativeConfig,
  {
    ignores: ["dist/**", ".expo/**", "eslint.config.js"],
  },
];
