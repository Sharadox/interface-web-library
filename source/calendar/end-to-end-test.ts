import { expect, test } from "@playwright/test";
import { checkPieceLook, openPiece } from "../test-fixture/visual-harness/look-check";

checkPieceLook("calendar");

test("More opens the day; Next moves a month", async ({ page }) => {
  await openPiece(page, "calendar");
  const month = page.getByRole("region").nth(1);
  await month.getByRole("button", { name: "1 More" }).click();
  await expect(month.getByRole("heading")).toHaveText("Thursday, 10 December 2026");
  await month.getByRole("button", { name: "Month" }).click();
  await month.getByRole("button", { name: "Next" }).click();
  await expect(month.getByRole("heading")).toHaveText("January 2027");
});
