import { expect, test } from "@playwright/test";
import { checkPieceLook, openPiece } from "../test-fixture/visual-harness/look-check";

checkPieceLook("side-menu");

test("folded, a link's words show as its tip on keyboard focus", async ({ page }) => {
  await openPiece(page, "side-menu");
  const folded = page.getByRole("navigation", { name: "Folded Areas" });
  await folded.getByRole("link", { name: "Leads 12" }).focus();
  const tip = await folded
    .getByRole("link", { name: "Leads 12" })
    .evaluate((link) => getComputedStyle(link, "::after").content);
  expect(tip).toBe('"Leads"');
  await page.getByRole("button", { name: "Collapse the Menu" }).click();
  await expect(page.getByRole("button", { name: "Expand the Menu" })).toHaveCount(2);
});
