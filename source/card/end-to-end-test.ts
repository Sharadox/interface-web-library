import { expect, test } from "@playwright/test";
import { checkPieceLook, openPiece } from "../test-fixture/visual-harness/look-check";

checkPieceLook("card");

test("on a wide card the actions sit beside the content; on a narrow one they go under it", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await openPiece(page, "card");
  const card = page.locator("main > div").nth(2);
  const body = (await card.locator(":scope > div").first().boundingBox())!;
  const action = (await card.locator(":scope > div").last().boundingBox())!;
  expect(action.x).toBeGreaterThanOrEqual(body.x + body.width);
  await page.setViewportSize({ width: 320, height: 640 });
  const narrowBody = (await card.locator(":scope > div").first().boundingBox())!;
  const narrowAction = (await card.locator(":scope > div").last().boundingBox())!;
  expect(narrowAction.y).toBeGreaterThanOrEqual(narrowBody.y + narrowBody.height);
  expect(narrowBody.width).toBeGreaterThan(180);
});
