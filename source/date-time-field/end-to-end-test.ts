import { expect, test } from "@playwright/test";
import { checkPieceLook, openPiece } from "../test-fixture/visual-harness/look-check";

checkPieceLook("date-time-field");

test("the time is the interface's own select", async ({ page }) => {
  await openPiece(page, "date-time-field");
  await page.getByRole("combobox", { name: "Time" }).first().click();
  await expect(page.getByRole("listbox")).toBeVisible();
  await page.getByRole("option", { name: "10:30" }).click();
  await expect(page.getByRole("combobox", { name: "Time" }).first()).toHaveText("10:30");
});
