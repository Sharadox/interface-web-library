import { expect, test } from "@playwright/test";
import { checkPieceLook, openPiece } from "../test-fixture/visual-harness/look-check";

checkPieceLook("action-menu");

for (const theme of ["plain", "decorated"] as const)
  test(`the open menu looks right (${theme})`, async ({ page }) => {
    await openPiece(page, "action-menu", theme);
    await page.getByRole("button", { name: "More for Job 12" }).press("Enter");
    await expect(page.getByRole("menuitem", { name: "Open" })).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(page.getByRole("menuitem", { name: "Delete" })).toBeFocused();
    await expect(page).toHaveScreenshot(`${theme}-open.png`);
  });
