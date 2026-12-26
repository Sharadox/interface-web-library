import { definePlaywrightConfiguration } from "@sharadox/playwright-configuration-web-library/playwright-configuration";

const port = Number(process.env.PORT ?? 3210);

// The pieces' visual tests: each piece's fixture, served from the source by Vite (`pnpm visual:start`). Each port
// keeps its own results, so runs side by side never clear each other's.
export default {
  ...definePlaywrightConfiguration({
    port,
    testDirectory: "source",
    serverCommand: `pnpm visual:start --port ${port} --strictPort`,
  }),
  outputDir: `test-results/${port}`,
};
