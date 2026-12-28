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

test("a primary button whose words grow while the pointer is on it (its glint crossing it) keeps its words", async ({
  page,
}) => {
  await openPiece(page, "button-group");
  const unlock = page.getByRole("group", { name: "Unlock" });
  await expect(unlock).not.toHaveAttribute("data-fit");
  await unlock.getByRole("button", { name: "Unlock With a Passkey" }).click();
  const waiting = unlock.getByRole("button", { name: "Waiting for Your Device…" });
  await expect(waiting).toBeVisible();
  // Over the next frames (each refit, the pointer still on the button), its words never leave.
  const fits = await unlock.evaluate(
    (group) =>
      new Promise<(string | null)[]>((done) => {
        const seen: (string | null)[] = [];
        const look = () => {
          seen.push(group.getAttribute("data-fit"));
          if (seen.length < 30) requestAnimationFrame(look);
          else done(seen);
        };
        requestAnimationFrame(look);
      }),
  );
  expect(fits.filter((fit) => fit === "icon")).toEqual([]);
  await expect(waiting.locator("[data-button-label]")).toHaveCSS("position", "static");
});

test("a group nested in another (a card's action) shows its words again once its room grows back, after a narrow window or a full-page screenshot", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 900 });
  await openPiece(page, "button-group");
  const nested = page.getByRole("group", { name: "Office" });
  const words = () =>
    nested
      .locator("[data-button-label]")
      .evaluateAll((labels) => labels.map((label) => label.scrollWidth <= label.clientWidth + 1));
  await expect(nested).not.toHaveAttribute("data-fit");
  await page.setViewportSize({ width: 240, height: 900 });
  await expect(nested).toHaveAttribute("data-fit", "icon");
  await page.setViewportSize({ width: 1024, height: 900 });
  await expect(nested).not.toHaveAttribute("data-fit");
  await expect(page.getByRole("group", { name: "Card Action" })).not.toHaveAttribute("data-fit");
  await expect.poll(words).toEqual([true, true]);
  await page.screenshot({ fullPage: true });
  await page.waitForTimeout(300);
  await expect(nested).not.toHaveAttribute("data-fit");
  await expect.poll(words).toEqual([true, true]);
});
