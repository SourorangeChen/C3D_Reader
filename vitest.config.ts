import { defineConfig } from "vitest/config";

// Unit tests run in Node; hook tests opt into jsdom with a
// `// @vitest-environment jsdom` comment. Browser and Electron
// behavior stays in Playwright (tests/*.spec.ts, tests/desktop).
export default defineConfig({
  test: {
    include: ["tests/unit/**/*.test.ts"],
    environment: "node",
  },
});
