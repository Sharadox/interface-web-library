import { expect, test } from "@playwright/test";
import { checkPieceLook, openPiece } from "../test-fixture/visual-harness/look-check";

checkPieceLook("data-table");

test("only one of the table and the cards is shown, and both sort", async ({ page }) => {
  await openPiece(page, "data-table");
  const wide = (page.viewportSize()?.width ?? 0) - 32 >= 720;
  await expect(page.getByRole("table", { name: "Jobs" })).toHaveCount(wide ? 1 : 0);
  await expect(page.getByRole("list", { name: "Jobs" })).toHaveCount(wide ? 0 : 1);
  if (wide) {
    await page.getByRole("button", { name: "Job", exact: true }).press("Enter");
    await expect(page.getByRole("columnheader", { name: "Job", exact: true })).toHaveAttribute(
      "aria-sort",
      "ascending",
    );
    await expect(page.locator("tbody tr").first()).toContainText("Job 7");
  } else {
    await page.getByRole("combobox", { name: "Sort By" }).click();
    await page.getByRole("option", { name: "Job, Descending" }).click();
    await expect(page.getByRole("listitem").first()).toContainText("Job 30");
  }
});
