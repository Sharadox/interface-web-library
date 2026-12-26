import type { DateFieldWords } from "@sharadox/interface-web-library/date-field/type";

export interface DateTimeFieldProperties {
  /** The date's label, and the group's name ("Visit"). */
  label: string;
  /** The time's label ("Time"). */
  timeLabel: string;
  words: DateFieldWords;
  /** The language dates and times are written in (`Intl`). */
  locale: string;
  /** The chosen moment, local (`yyyy-mm-ddThh:mm`, "" for none), when the parent keeps it; otherwise `defaultValue` starts it. */
  value?: string;
  defaultValue?: string;
  /** The moment once both a date and a time are there (`yyyy-mm-ddThh:mm`), "" when either goes. */
  onChange?: (value: string) => void;
  /** The form field the moment is sent as. */
  name?: string;
  /** The minutes between the times offered (15 by default). */
  minuteStep?: number;
  /** The earliest and latest days (ISO dates). */
  min?: string;
  max?: string;
  weekStart?: number;
  today?: string;
  placeholder?: string;
  /** Shown while no time is chosen. */
  timePlaceholder?: string;
  hint?: string;
  error?: string | null;
  disabled?: boolean;
  className?: string;
}
