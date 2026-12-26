import { expect, test } from "@playwright/test";
import { openPiece } from "../test-fixture/visual-harness/look-check";

/** Whether the notification is what the browser finds on top at its middle (nothing, backdrop included, over it). */
const onTop = (page: import("@playwright/test").Page, name: RegExp) =>
  page
    .getByRole("alert")
    .or(page.getByRole("status"))
    .filter({ hasText: name })
    .evaluate((toast) => {
      const box = toast.getBoundingClientRect();
      const found = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
      return found !== null && toast.contains(found);
    });

for (const width of [1280, 320]) {
  test(`a notification shown while a dialog is open sits above the dialog and its backdrop, at ${width} px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await openPiece(page, "toast");
    await page.waitForTimeout(400);
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByRole("alert")).toBeVisible();
    expect(await onTop(page, /price/)).toBe(true);
    // Its close button works over the dialog, which stays open.
    await page.getByRole("button", { name: "Dismiss" }).click();
    await expect(page.getByRole("alert")).toHaveCount(0);
    await expect(page.locator("dialog[open]")).toHaveCount(1);
    // The dialog closed, notifications show over the page again.
    await page.getByRole("button", { name: "Close" }).click();
    await expect(page.locator("dialog[open]")).toHaveCount(0);
    await page.getByRole("button", { name: "Notify" }).click();
    expect(await onTop(page, /Saved/)).toBe(true);
  });
}
