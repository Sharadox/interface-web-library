import { expect, test } from "@playwright/test";
import { checkPieceLook, openPiece } from "../test-fixture/visual-harness/look-check";

checkPieceLook("card");

test("on a wide card the actions sit beside the content; on a phone they come before the content, beside the heading or under it", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await openPiece(page, "card");
  const card = page.locator("main > div").nth(2);
  const part = (index: number) => card.locator(":scope > div").nth(index).boundingBox();
  const [head, action, body] = [(await part(0))!, (await part(1))!, (await part(2))!];
  expect(action.x).toBeGreaterThanOrEqual(head.x + head.width);
  expect(action.x).toBeGreaterThanOrEqual(body.x + body.width);
  await page.setViewportSize({ width: 320, height: 640 });
  const [narrowHead, narrowAction, narrowBody] = [(await part(0))!, (await part(1))!, (await part(2))!];
  expect(narrowAction.y).toBeGreaterThanOrEqual(narrowHead.y + narrowHead.height);
  expect(narrowBody.y).toBeGreaterThanOrEqual(narrowAction.y + narrowAction.height);
  expect(narrowBody.width).toBeGreaterThan(180);
});
