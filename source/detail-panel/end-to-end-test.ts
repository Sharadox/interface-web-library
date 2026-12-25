import { expect, test } from "@playwright/test";
import { checkPieceLook, openPiece } from "../test-fixture/visual-harness/look-check";

checkPieceLook("detail-panel");

test("a tab shows its part, the others stay drawn but hidden", async ({ page }) => {
  await openPiece(page, "detail-panel");
  await page.getByRole("tab", { name: "Money" }).click();
  await expect(page.getByRole("tabpanel")).toContainText("money");
  await expect(page.getByText("Everything about the job's overview, one click away.")).toBeHidden();
});
