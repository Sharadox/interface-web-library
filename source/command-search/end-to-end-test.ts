import { expect, test } from "@playwright/test";
import { checkPieceLook, openPiece } from "../test-fixture/visual-harness/look-check";

checkPieceLook("command-search");

for (const theme of ["plain", "decorated"] as const)
  test(`Ctrl+K opens it; typing finds; the arrows mark (${theme})`, async ({ page }) => {
    await openPiece(page, "command-search", theme);
    await page.keyboard.press("Control+k");
    const box = page.getByRole("combobox", { name: "Search Everything" });
    await expect(box).toBeFocused();
    await expect(page.getByRole("option", { name: "Add Job" })).toBeVisible();
    await box.fill("2026");
    await expect(page.getByRole("option", { name: /Ana Silva/ }).last()).toBeVisible();
    await page.keyboard.press("ArrowDown");
    await expect(page.getByRole("option", { name: /Job 2026\/12/ })).toHaveAttribute("aria-selected", "true");
    await expect(page).toHaveScreenshot(`${theme}-open.png`);
    await page.keyboard.press("Enter");
    await expect(box).toHaveCount(0);
    expect(page.url()).toContain("#job-12");
  });
