// @vitest-environment happy-dom
import { act, cleanup, render, screen } from "@testing-library/react";
import { useEffect } from "react";
import { afterEach, expect, test } from "vitest";
import { ToastProvider } from "@sharadox/interface-web-library/toast";
import { useScreenAction } from "@sharadox/interface-web-library/screen-action";
import type { ScreenActionWords, ScreenAnswer } from "@sharadox/interface-web-library/screen-action/type";

afterEach(cleanup);

const WORDS: ScreenActionWords = {
  done: "Done.",
  failed: "Something went wrong. Please try again.",
  explain: ({ reason, retryAfterSeconds }) =>
    `Refused: ${reason}${retryAfterSeconds ? ` (${retryAfterSeconds} s)` : ""}`,
};
type Run = ReturnType<typeof useScreenAction>;
let run: Run;
/** Hands the hook's runner to the test. */
function Runner({ onRun }: { onRun: (run: Run) => void }) {
  const hooked = useScreenAction(WORDS);
  useEffect(() => onRun(hooked), [hooked, onRun]);
  return null;
}

test("runs an action: a notification when done, the refusal explained, a failure apologized for", async () => {
  render(
    <ToastProvider label="Communications" dismissLabel="Dismiss">
      <Runner onRun={(value) => (run = value)} />
    </ToastProvider>,
  );
  let result = false;
  await act(async () => {
    result = await run(async () => null, "Saved.");
  });
  expect(result).toBe(true);
  expect(screen.getByText("Saved.")).toBeTruthy();
  await act(async () => {
    result = await run(async (): Promise<ScreenAnswer> => ({ reason: "rate-limit", retryAfterSeconds: 30 }));
  });
  expect(result).toBe(false);
  expect(screen.getByText("Refused: rate-limit (30 s)")).toBeTruthy();
  await act(async () => {
    result = await run(async () => {
      throw new Error("offline");
    });
  });
  expect(result).toBe(false);
  expect(screen.getByText("Something went wrong. Please try again.")).toBeTruthy();
  await act(async () => {
    result = await run(async () => null);
  });
  expect(screen.getByText("Done.")).toBeTruthy();
});
