"use client";
import { useCallback } from "react";
import { useToast } from "@sharadox/interface-web-library/toast";
import type { ScreenActionWords, ScreenAnswer } from "@sharadox/interface-web-library/screen-action/type";

/**
 * Runs a screen's server action and shows its result as a notification: `done` (or the words' `done`) once done,
 * the refusal explained by the words' `explain` otherwise, the words' `failed` if it threw. True when it was done,
 * so the screen keeps its instant change, or takes it back. Keep `words` stable (a constant, or `useMemo`).
 *
 * @example
 * const run = useScreenAction({ done: "Done.", failed: "Something Went Wrong.", explain: (refusal) => refusal.reason });
 * if (!(await run(() => removeEmail(contactId), "Removed."))) restore();
 */
export function useScreenAction(words: ScreenActionWords) {
  const { notify } = useToast();
  return useCallback(
    async (action: () => Promise<ScreenAnswer>, done: string = words.done): Promise<boolean> => {
      let answer: ScreenAnswer;
      try {
        answer = await action();
      } catch {
        notify(words.failed, "error");
        return false;
      }
      if (answer) {
        notify(words.explain(answer), "error");
        return false;
      }
      notify(done, "success");
      return true;
    },
    [words, notify],
  );
}
