import { expect, test } from "@playwright/test";
import { openPiece } from "../test-fixture/visual-harness/look-check";

/** WCAG's relative luminance of an `rgb(…)` color. */
function luminance(color: string): number {
  const [red, green, blue] = color
    .match(/[\d.]+/g)!
    .slice(0, 3)
    .map(Number) as [number, number, number];
  const linear = (channel: number) => {
    const value = channel / 255;
    return value <= 0.039_28 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(red) + 0.7152 * linear(green) + 0.0722 * linear(blue);
}

/** WCAG's contrast ratio of two colors (1 to 21). */
function contrast(first: string, second: string): number {
  const [light, dark] = [luminance(first), luminance(second)].sort((a, b) => b - a) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}

for (const theme of ["plain", "decorated"] as const) {
  test(`the danger button's words pass WCAG AA on its color (${theme})`, async ({ page }) => {
    await openPiece(page, "button", theme);
    const button = page.getByRole("button", { name: "Reset Test Data" });
    const { color, background } = await button.evaluate((element) => {
      const style = getComputedStyle(element);
      return { color: style.color, background: style.backgroundColor };
    });
    expect(contrast(color, background)).toBeGreaterThanOrEqual(4.5);
  });
}

test("a button's icon is 16 px, or the size --interface-button-icon-size gives it", async ({ page }) => {
  await openPiece(page, "button");
  const icon = page.getByRole("button", { name: "Save" }).locator("svg").first();
  expect((await icon.boundingBox())!.width).toBeCloseTo(16, 0);
  await page.evaluate(() => document.body.style.setProperty("--interface-button-icon-size", "14px"));
  expect((await icon.boundingBox())!.width).toBeCloseTo(14, 0);
});

test("a secondary button whose menu is open keeps its hover look (its edge and words)", async ({ page }) => {
  await openPiece(page, "button");
  const look = (name: string) =>
    page.getByRole("button", { name }).evaluate((element) => {
      const style = getComputedStyle(element);
      return { edge: style.boxShadow, color: style.color };
    });
  const closed = await look("Cancel");
  const open = await look("Account Menu");
  await page.getByRole("button", { name: "Cancel" }).hover();
  await page.waitForTimeout(700);
  const hovered = await look("Cancel");
  expect(hovered).not.toEqual(closed);
  expect(open).toEqual(hovered);
});
