/// <reference types="vite/client" />
import { createRoot } from "react-dom/client";
import type { ComponentType } from "react";
import font from "next/dist/compiled/@vercel/og/Geist-Regular.ttf?url";
import { InterfaceTheme } from "@sharadox/interface-web-library/interface-theme";
import { ToastProvider } from "@sharadox/interface-web-library/toast";
import { HARNESS_THEMES } from "./theme";

/** Every piece's fixture: `source/<piece>/test-fixture/index.tsx`, its default export showing the piece's states. */
const FIXTURES = import.meta.glob<{ default: ComponentType }>("../../*/test-fixture/index.tsx");

const query = new URLSearchParams(location.search);
const piece = query.get("piece") ?? "";
const look = HARNESS_THEMES[query.get("theme") ?? "plain"] ?? HARNESS_THEMES.plain!;
const load = FIXTURES[`../../${piece}/test-fixture/index.tsx`];

// What every site's reset does: borders and padding inside the size; form elements in the page's font.
const reset = document.createElement("style");
reset.textContent =
  "*, *::before, *::after { box-sizing: border-box } button, input, textarea, select { font: inherit }";
document.head.append(reset);

// One font, shipped with Next.js, so screenshots match on every machine.
const face = new FontFace("Harness", `url(${font})`);
document.fonts.add(face);
Object.assign(document.body.style, {
  margin: "0",
  padding: "24px 16px",
  fontFamily: "Harness, sans-serif",
  fontSize: "16px",
  WebkitFontSmoothing: "antialiased",
  ...look.page,
});

// No fixture: the page never says it is ready, so the test fails instead of keeping a picture of nothing.
if (!load) throw new Error(`No fixture for "${piece}".`);
const Fixture = (await load()).default;
await face.load();
createRoot(document.getElementById("root")!).render(
  <InterfaceTheme theme={look.theme}>
    <ToastProvider label="Notifications" dismissLabel="Dismiss">
      <main
        style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 24, maxWidth: 960, margin: "0 auto" }}
      >
        <Fixture />
      </main>
    </ToastProvider>
  </InterfaceTheme>,
);
document.body.dataset.ready = "";
