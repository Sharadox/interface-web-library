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
  // Beside the heading (its buttons showing only their icons, with room for them) or under it.
  const beside = narrowAction.x >= narrowHead.x + narrowHead.width;
  expect(beside || narrowAction.y >= narrowHead.y + narrowHead.height).toBe(true);
  expect(narrowBody.y).toBeGreaterThanOrEqual(narrowAction.y + narrowAction.height);
  expect(narrowBody.width).toBeGreaterThan(180);
});

test("a card's action buttons share one row: beside the content where they fit, under it at 320 px", async ({
  page,
}) => {
  for (const [width, theme] of [
    [1024, "plain"],
    [320, "plain"],
    [320, "decorated"],
  ] as const) {
    await page.setViewportSize({ width, height: 768 });
    await openPiece(page, "card", theme);
    const buttons = page.locator("main > div").nth(2).getByRole("button");
    const [pause, finish] = [(await buttons.nth(0).boundingBox())!, (await buttons.nth(1).boundingBox())!];
    expect(Math.abs(pause.y + pause.height / 2 - (finish.y + finish.height / 2))).toBeLessThan(1);
  }
});

test("an open list inside a card is never painted over by the card that follows it", async ({ page }) => {
  for (const width of [1024, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await openPiece(page, "card");
    await page.getByRole("combobox", { name: "Type" }).click();
    // Every option, those over the next card included, is the topmost thing at its own point.
    for (const option of await page.getByRole("option").all()) {
      await option.scrollIntoViewIfNeeded();
      const box = (await option.boundingBox())!;
      const topmost = await page.evaluate(
        ({ x, y }) => document.elementFromPoint(x, y)?.closest("[role=option]")?.textContent ?? null,
        { x: box.x + box.width / 2, y: box.y + box.height / 2 },
      );
      expect(topmost).toBe(await option.textContent());
    }
  }
});
