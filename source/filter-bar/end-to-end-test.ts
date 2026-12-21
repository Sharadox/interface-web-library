import { expect, test } from "@playwright/test";
import { checkPieceLook, openPiece } from "../test-fixture/visual-harness/look-check";

checkPieceLook("filter-bar");

test("chips toggle by keyboard and Clear Filters turns them all off", async ({ page }) => {
  await openPiece(page, "filter-bar");
  const drafts = page.getByRole("button", { name: "Drafts 4" }).first();
  await drafts.focus();
  await page.keyboard.press("Space");
  await expect(drafts).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Clear Filters" }).first().click();
  await expect(page.locator("[aria-pressed=true]")).toHaveCount(0);
  await page.getByRole("searchbox").fill("");
  await expect(page.getByRole("button", { name: "Clear the Search" })).toHaveCount(0);
});
