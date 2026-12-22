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
