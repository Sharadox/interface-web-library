import type { InputHTMLAttributes } from "react";

export interface DateTextInputProperties extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "value" | "onChange" | "min" | "max"
> {
  /** The date (an ISO date), or "" for none. */
  value: string;
  /** The date typed (an ISO date), or "" while what is typed isn't a day between `min` and `max`. */
  onChange: (iso: string) => void;
  /** The language whose way of writing dates is shown and read. */
  locale: string;
  /** The earliest and latest days (ISO dates). */
  min?: string;
  max?: string;
}
