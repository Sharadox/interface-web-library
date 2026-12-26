import { expect, test } from "@playwright/test";
import { findButtonTextWraps } from "@sharadox/test-web-library/button-text-wrap-check";
import { checkPieceLook, openPiece } from "../test-fixture/visual-harness/look-check";

checkPieceLook("button-group");

test("where the words fit they show; too narrow, only the icons, on one row, their words still their names and a tip on hover and focus", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await openPiece(page, "button-group");
  const wide = page.getByRole("group", { name: "Showroom" });
  const narrow = page.getByRole("group", { name: "Workshop" });
  await expect(wide).not.toHaveAttribute("data-fit");
  await expect(narrow).toHaveAttribute("data-fit", "icon");
  expect(await page.locator("body").evaluate(findButtonTextWraps)).toEqual([]);
  const show = narrow.getByRole("button", { name: "Show Locations" });
  const print = narrow.getByRole("link", { name: "Print Labels" });
  const [first, second] = [(await show.boundingBox())!, (await print.boundingBox())!];
  expect(Math.abs(first.y - second.y)).toBeLessThan(1);
  expect(first.width).toBeLessThan(60);
  await show.hover();
  await expect(narrow.getByRole("tooltip")).toHaveText("Show Locations");
  await print.focus();
  await expect(narrow.getByRole("tooltip")).toHaveText("Print Labels");
  await page.keyboard.press("Escape");
  await expect(narrow.getByRole("tooltip")).toHaveCount(0);
  // Wider again, the words come back.
  await page.evaluate(() => {
    (document.querySelector('[aria-label="Workshop"]')!.parentElement as HTMLElement).style.width = "520px";
  });
  await expect(narrow).not.toHaveAttribute("data-fit");
});
