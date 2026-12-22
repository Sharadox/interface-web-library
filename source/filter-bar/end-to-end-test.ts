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

test("at 320 px the chips wrap onto as many lines as they take, every one in view", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await openPiece(page, "filter-bar");
  const group = page.getByRole("group").first();
  const scroll = await group.evaluate((element) => element.scrollWidth - element.clientWidth);
  expect(scroll).toBeLessThanOrEqual(0);
  const chips = group.getByRole("button");
  const first = (await chips.first().boundingBox())!;
  const last = (await chips.last().boundingBox())!;
  expect(last.y).toBeGreaterThan(first.y);
  expect(last.x + last.width).toBeLessThanOrEqual(320);
});
