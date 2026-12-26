import { expect, test } from "@playwright/test";
import { checkPieceLook, openPiece } from "../test-fixture/visual-harness/look-check";

checkPieceLook("section");

test("the Add sits at the end of its heading's row; on a phone, the row's whole width under the line", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await openPiece(page, "section");
  const add = page.getByRole("button", { name: "Add Request" });
  const heading = page.getByRole("heading", { name: "Payment Requests" });
  const [wideAdd, wideHeading] = [(await add.boundingBox())!, (await heading.boundingBox())!];
  expect(wideAdd.x).toBeGreaterThan(wideHeading.x + wideHeading.width);
  expect(wideAdd.y).toBeLessThan(wideHeading.y + wideHeading.height);
  await page.setViewportSize({ width: 320, height: 640 });
  const line = page.getByText("Each request with its due date and the ways to pay.");
  const [narrowAdd, narrowLine] = [(await add.boundingBox())!, (await line.boundingBox())!];
  expect(narrowAdd.y).toBeGreaterThanOrEqual(narrowLine.y + narrowLine.height);
  expect(narrowAdd.width).toBeGreaterThan(240);
});
