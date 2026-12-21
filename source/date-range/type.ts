import type { MonthGridWords } from "@sharadox/interface-web-library/month-grid/type";

/** A range of days: its first and last (ISO dates, "" while not chosen). */
export interface DateRangeValue {
  start: string;
  end: string;
}

/** The date range's words, in the reader's language and Title Case. */
export interface DateRangeWords extends MonthGridWords {
  /** The calendar button's and the popup's name ("Choose Dates"). */
  chooseDates: string;
  /** The names of the two typed dates ("Start", "End"). */
  start: string;
  end: string;
}

export interface DateRangeProperties {
  /** The group's name ("Absence"). */
  label: string;
  words: DateRangeWords;
  /** The language dates are written and named in (`Intl`). */
  locale: string;
  /** The chosen range, when the parent keeps it; otherwise `defaultValue` starts it. */
  value?: DateRangeValue;
  defaultValue?: DateRangeValue;
  /** The range as it changes: after the first day picked, `end` is "" until the second. */
  onChange?: (range: DateRangeValue) => void;
  /** The form fields are `<name>-start` and `<name>-end`, unless `startName` and `endName` say otherwise. */
  name?: string;
  startName?: string;
  endName?: string;
  /** The earliest and latest days (ISO dates). */
  min?: string;
  max?: string;
  weekStart?: number;
  today?: string;
  placeholder?: string;
  hint?: string;
  error?: string | null;
  disabled?: boolean;
  className?: string;
}
