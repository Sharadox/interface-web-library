import { expect, test, type Page } from "@playwright/test";
import { findButtonTextWraps } from "@sharadox/test-web-library/button-text-wrap-check";

/** Opens a piece's fixture in a look and waits until it is drawn. */
export async function openPiece(page: Page, piece: string, theme: "plain" | "decorated" = "plain") {
  await page.goto(`/?piece=${piece}&theme=${theme}`);
  await page.locator("body[data-ready]").waitFor();
  await page.evaluate(() => document.fonts.ready);
}

/**
 * How far the page reaches past the screen's width (0 or less: nothing sideways), measured against the screen's set
 * width: a phone's browser widens its layout to fit what overflows, so its own width would hide it.
 */
export const overflowOf = async (page: Page) => {
  const width = page.viewportSize()!.width;
  return (await page.evaluate(() => document.documentElement.scrollWidth)) - width;
};

/**
 * The visual tests of a piece: its fixture in both looks, on the project's screen (a desktop or a phone) and at
 * 320 px, each failing when anything reaches past the screen's width sideways or any button's words wrap onto a
 * second line, and compared with its kept screenshot.
 *
 * @example
 * checkPieceLook("status-badge");
 */
export function checkPieceLook(piece: string) {
  for (const theme of ["plain", "decorated"] as const) {
    test(`${piece} looks right (${theme})`, async ({ page }) => {
      await openPiece(page, piece, theme);
      expect(await overflowOf(page)).toBeLessThanOrEqual(0);
      await expect.poll(() => page.locator("body").evaluate(findButtonTextWraps)).toEqual([]);
      await expect(page).toHaveScreenshot(`${theme}.png`, { fullPage: true });
    });
    test(`${piece} fits 320 px (${theme})`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 640 });
      await openPiece(page, piece, theme);
      expect(await overflowOf(page)).toBeLessThanOrEqual(0);
      await expect.poll(() => page.locator("body").evaluate(findButtonTextWraps)).toEqual([]);
      await expect(page).toHaveScreenshot(`${theme}-320.png`, { fullPage: true });
    });
  }
}
