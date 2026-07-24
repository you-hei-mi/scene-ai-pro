import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    include: ["tests/unit/**/*.test.ts"],
    coverage: {
      provider: "v8",
      include: ["server/utils/crypto.ts"],
      thresholds: {
        statements: 90,
        branches: 80,
        functions: 90,
      },
    },
  },
});
