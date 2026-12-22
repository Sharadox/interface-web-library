import { expect, test } from "@playwright/test";
import { checkPieceLook, openPiece } from "../test-fixture/visual-harness/look-check";

checkPieceLook("editable-field");

test("on a wide panel the buttons sit beside the value; on a narrow one they go under it", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await openPiece(page, "editable-field");
  const summary = page.locator("[data-part=summary]").nth(1);
  const text = (await summary.locator(":scope > div").first().boundingBox())!;
  const actions = (await summary.locator(":scope > div").last().boundingBox())!;
  expect(actions.x).toBeGreaterThanOrEqual(text.x + text.width);
  await page.setViewportSize({ width: 320, height: 640 });
  const narrowText = (await summary.locator(":scope > div").first().boundingBox())!;
  const narrowActions = (await summary.locator(":scope > div").last().boundingBox())!;
  expect(narrowActions.y).toBeGreaterThanOrEqual(narrowText.y + narrowText.height);
  expect(narrowText.width).toBeGreaterThan(180);
});
