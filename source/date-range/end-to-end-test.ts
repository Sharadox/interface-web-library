import { expect, test } from "@playwright/test";
import { checkPieceLook, openPiece } from "../test-fixture/visual-harness/look-check";

checkPieceLook("date-range");

test("a start, the days previewed under the pointer, then an end", async ({ page }) => {
  await openPiece(page, "date-range");
  await page.getByRole("button", { name: "Choose Dates" }).first().click();
  await page.getByRole("button", { name: "Tuesday, 8 December 2026", exact: true }).click();
  await page.getByRole("button", { name: "Friday, 11 December 2026", exact: true }).hover();
  await expect(page).toHaveScreenshot("open.png");
  await page.getByRole("button", { name: "Friday, 11 December 2026", exact: true }).click();
  await expect(page.getByRole("textbox", { name: "Start" }).first()).toHaveValue("08/12/2026");
  await expect(page.getByRole("textbox", { name: "End" }).first()).toHaveValue("11/12/2026");
});
