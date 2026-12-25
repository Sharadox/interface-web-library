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

test("a panel's buttons share one row: beside the value where they fit, full width under it at 320 px", async ({
  page,
}) => {
  for (const [width, theme] of [
    [1024, "plain"],
    [320, "plain"],
    // Wide buttons (26 px each side, spaced capitals): on a phone they show only their icons to share the row.
    [320, "decorated"],
  ] as const) {
    await page.setViewportSize({ width, height: 768 });
    await openPiece(page, "editable-field", theme);
    const summary = page.locator("[data-part=summary]").nth(1);
    const [edit, remove] = [
      (await summary.getByRole("button", { name: "Change Address" }).boundingBox())!,
      (await summary.getByRole("button", { name: "Remove" }).boundingBox())!,
    ];
    expect(Math.abs(edit.y + edit.height / 2 - (remove.y + remove.height / 2))).toBeLessThan(1);
  }
  const summary = (await page.locator("[data-part=summary]").nth(1).boundingBox())!;
  const actions = (await page.locator("[data-part=summary]").nth(1).locator(":scope > div").last().boundingBox())!;
  expect(actions.width).toBeGreaterThan(summary.width - 1);
});
