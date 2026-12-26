import { expect, test } from "@playwright/test";
import { openPiece } from "../test-fixture/visual-harness/look-check";

for (const width of [1280, 320]) {
  test(`the dialog's content is never wider than the dialog, at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await openPiece(page, "dialog");
    const dialog = page.locator("dialog[open]");
    // Its opening movement done: a scaled box measures smaller.
    await page.waitForTimeout(400);
    const { scroll, client } = await dialog.evaluate((element) => ({
      scroll: element.scrollWidth,
      client: element.clientWidth,
    }));
    expect(scroll).toBeLessThanOrEqual(client);
    // A field takes the dialog's whole width, inside its padding.
    const field = await page
      .getByRole("textbox", { name: "Number" })
      .evaluate((input) => input.closest("div")!.clientWidth);
    expect(field).toBeGreaterThan(client - 48);
  });
}
