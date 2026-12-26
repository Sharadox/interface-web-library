/** How a day is marked: chosen (`selected`), a range's first or last day, or a day inside it. */
export type DayMark = "selected" | "start" | "end" | "inside";

/** The words of the month grid's buttons, in the reader's language and Title Case. */
export interface MonthGridWords {
  previousMonth: string;
  nextMonth: string;
}

export interface MonthGridProperties {
  /** The day the keyboard is on (an ISO date): its month is the one shown. */
  focused: string;
  /** Moves the keyboard's day (and so the month shown). */
  onFocusChange: (iso: string) => void;
  /** A day chosen (a click, Enter or Space). */
  onChoose: (iso: string) => void;
  /** The day under the pointer, null once it leaves the grid (a range's preview). */
  onHover?: (iso: string | null) => void;
  /** How each day is marked. */
  mark?: (iso: string) => DayMark | undefined;
  /** The language of the month's and days' names (`Intl`). */
  locale: string;
  /** The first day of the week: 0 Sunday, 1 Monday (the default)… */
  weekStart?: number;
  /** The earliest and latest days that can be chosen (ISO dates). */
  min?: string;
  max?: string;
  /** Today (an ISO date), marked. */
  today?: string;
  /** Puts the keyboard on the focused day as it shows. */
  autoFocus?: boolean;
  words: MonthGridWords;
}
