import { expect, test } from "@playwright/test";
import { checkPieceLook, openPiece } from "../test-fixture/visual-harness/look-check";

checkPieceLook("date-field");

test("the month grid opens under the field, on the chosen day, and the keyboard chooses", async ({ page }) => {
  await openPiece(page, "date-field");
  const field = page.getByRole("textbox", { name: "Collection" });
  await page.getByRole("button", { name: "Choose a Date" }).nth(1).click();
  await expect(page.getByRole("dialog", { name: "Choose a Date" })).toBeVisible();
  await expect(page.locator(":focus")).toHaveAccessibleName(/22 December 2026/);
  await expect(page).toHaveScreenshot("open.png");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(field).toHaveValue("29/12/2026");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
