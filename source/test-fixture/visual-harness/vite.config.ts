import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const source = fileURLToPath(new URL("../../", import.meta.url));
const root = fileURLToPath(new URL("../../../", import.meta.url));

/**
 * The visual harness: a page showing one piece's fixture (`/?piece=<folder>&theme=plain|decorated`), served by Vite
 * from the source, for the Playwright visual tests (`pnpm visual:start`).
 */
export default defineConfig({
  root: fileURLToPath(new URL("./", import.meta.url)),
  plugins: [react()],
  resolve: {
    alias: [
      { find: /^@sharadox\/interface-web-library\/(.*)$/, replacement: `${source}$1` },
      // next/link needs Next's router; outside Next a plain anchor draws the same.
      { find: /^next\/link$/, replacement: `${source}test-fixture/visual-harness/link.tsx` },
    ],
  },
  css: { preprocessorOptions: { scss: { loadPaths: [source] } } },
  server: { fs: { allow: [root] } },
  logLevel: "warn",
});
