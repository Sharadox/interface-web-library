/** Why the server refused something: a reason key (words for it come from the application), and when to try again. */
export interface ScreenRefusal {
  reason: string;
  retryAfterSeconds?: number;
}

/** What a screen's server action answers: null once done, or why not. */
export type ScreenAnswer = ScreenRefusal | null;

/** What a screen says about its actions' results, in the reader's language. */
export interface ScreenActionWords {
  /** Said once an action is done, unless the action brings its own words ("Done."). */
  done: string;
  /** Said when an action failed without an answer (offline, a crash). */
  failed: string;
  /** The words of a refusal's reason. */
  explain: (refusal: ScreenRefusal) => string;
}
