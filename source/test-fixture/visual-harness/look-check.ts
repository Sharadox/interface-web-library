import { expect, test, type Page } from "@playwright/test";

/** Opens a piece's fixture in a look and waits until it is drawn. */
export async function openPiece(page: Page, piece: string, theme: "plain" | "decorated" = "plain") {
  await page.goto(`/?piece=${piece}&theme=${theme}`);
  await page.locator("body[data-ready]").waitFor();
  await page.evaluate(() => document.fonts.ready);
}

/**
 * The visual tests of a piece: its fixture in both looks, on the project's screen (a desktop or a phone) and at
 * 320 px, each compared with its kept screenshot.
 *
 * @example
 * checkPieceLook("status-badge");
 */
export function checkPieceLook(piece: string) {
  for (const theme of ["plain", "decorated"] as const) {
    test(`${piece} looks right (${theme})`, async ({ page }) => {
      await openPiece(page, piece, theme);
      await expect(page).toHaveScreenshot(`${theme}.png`, { fullPage: true });
    });
    test(`${piece} fits 320 px (${theme})`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 640 });
      await openPiece(page, piece, theme);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      await expect(page).toHaveScreenshot(`${theme}-320.png`, { fullPage: true });
    });
  }
}
