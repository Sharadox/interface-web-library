/** A day on the calendar, without a time or a time zone. `month` is 1–12. */
export interface DateParts {
  year: number;
  month: number;
  day: number;
}

/** An instant's date and time as read in a time zone. */
export interface ZonedParts extends DateParts {
  hour: number;
  minute: number;
}
