import type { ReactNode } from "react";

/** The words of a number field's buttons, in the reader's language. */
export interface NumberFieldWords {
  /** "Decrease". */
  decrease: string;
  /** "Increase". */
  increase: string;
}

export interface NumberFieldProperties {
  label: string;
  words: NumberFieldWords;
  /** The value, when the parent keeps it (null: empty); otherwise `defaultValue` starts it. */
  value?: number | null;
  defaultValue?: number | null;
  /** Called with each value set (on leaving the field, a step or a button), null when emptied. */
  onChange?: (value: number | null) => void;
  /** The form field the value is sent as, a plain number ("1234.5"), empty when empty. */
  name?: string;
  min?: number;
  max?: number;
  /** How much the arrows and the buttons move it (1 unless told); PageUp and PageDown move it ten times as much. */
  step?: number;
  /** The decimals it keeps and shows: as many as the step has, unless told. */
  decimals?: number;
  /** How the number is written and read ("pt": 1234,5); English unless told. */
  locale?: string;
  /** A unit before the number ("€"), its own section of the field. */
  prefix?: ReactNode;
  /** A unit after the number ("m", "%"), its own section of the field. */
  suffix?: ReactNode;
  /** The − and + buttons (true unless told). */
  stepper?: boolean;
  hint?: string;
  error?: string | null;
  disabled?: boolean;
  placeholder?: string;
  id?: string;
  className?: string;
}
