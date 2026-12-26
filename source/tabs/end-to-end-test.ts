import { expect, test } from "@playwright/test";
import { checkPieceLook, openPiece } from "../test-fixture/visual-harness/look-check";

checkPieceLook("tabs");

test("the keyboard moves between tabs and the line glides under the chosen one", async ({ page }) => {
  await openPiece(page, "tabs");
  await page.getByRole("tab", { name: /^Tasks/ }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Files" })).toBeFocused();
  await expect(page.getByRole("tabpanel")).toHaveText("No files yet.");
  const files = await page.getByRole("tab", { name: "Files" }).boundingBox();
  const line = await page.locator("[role=tablist] [data-part=indicator]").boundingBox();
  expect(Math.round(line!.x)).toBe(Math.round(files!.x));
  expect(Math.round(line!.width)).toBe(Math.round(files!.width));
});
