import { defineConfig } from "eslint/config";
import base from "@mts/eslint-config/base";

export default defineConfig([...base, { ignores: ["dist/**"] }]);
