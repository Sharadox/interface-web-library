import { expect, test } from "@playwright/test";
import { checkPieceLook, openPiece } from "../test-fixture/visual-harness/look-check";

checkPieceLook("detail-panel");

test("a tab shows its part, the others stay drawn but hidden", async ({ page }) => {
  await openPiece(page, "detail-panel");
  await page.getByRole("tab", { name: "Money" }).click();
  await expect(page.getByRole("tabpanel")).toContainText("money");
  await expect(page.getByText("Everything about the job's overview, one click away.")).toBeHidden();
});

test("a long title stays within two lines, its whole text kept for readers", async ({ page }) => {
  await openPiece(page, "detail-panel");
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toContainText("with brass nails and new springs");
  const { height, line } = await heading.evaluate((element) => ({
    height: element.getBoundingClientRect().height,
    line: Number.parseFloat(getComputedStyle(element).lineHeight),
  }));
  expect(height).toBeLessThanOrEqual(line * 2 + 1);
});
