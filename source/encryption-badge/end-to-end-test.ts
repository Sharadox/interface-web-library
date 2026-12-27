import { expect, test } from "@playwright/test";
import { checkPieceLook, openPiece } from "../test-fixture/visual-harness/look-check";

checkPieceLook("encryption-badge");

test("a badge's sentence opens by keyboard and describes it", async ({ page }) => {
  await openPiece(page, "encryption-badge");
  const badge = page.getByRole("button", { name: "Not Encrypted" }).first();
  await badge.focus();
  await expect(page.getByRole("tooltip")).toHaveText("Event times stay readable so we can send your reminders.");
  await expect(badge).toHaveAccessibleDescription("Event times stay readable so we can send your reminders.");
});
