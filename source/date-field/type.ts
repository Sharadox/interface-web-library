import type { MonthGridWords } from "@sharadox/interface-web-library/month-grid/type";

/** The date field's words, in the reader's language and Title Case. */
export interface DateFieldWords extends MonthGridWords {
  /** The calendar button's and the popup's name ("Choose a Date"). */
  chooseDate: string;
}

export interface DateFieldProperties {
  label: string;
  words: DateFieldWords;
  /** The language dates are written and named in (`Intl`): "pt", "en-GB"… */
  locale: string;
  /** The chosen day (an ISO date, "" for none), when the parent keeps it; otherwise `defaultValue` starts it. */
  value?: string;
  defaultValue?: string;
  /** The day chosen or typed (an ISO date), "" while there is none. */
  onChange?: (iso: string) => void;
  /** The form field the ISO date is sent as. */
  name?: string;
  /** The earliest and latest days that can be chosen (ISO dates). */
  min?: string;
  max?: string;
  /** The first day of the week: 0 Sunday, 1 Monday (the default)… */
  weekStart?: number;
  /** Today (an ISO date; the browser's today when left out): marked, and where the grid starts without a value. */
  today?: string;
  /** Shown while empty (how a date is typed: "dd/mm/aaaa"). */
  placeholder?: string;
  hint?: string;
  /** What's wrong with the value; marks the field invalid. */
  error?: string | null;
  disabled?: boolean;
  required?: boolean;
  id?: string;
  className?: string;
}
