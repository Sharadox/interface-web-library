import type { StatusTone } from "@sharadox/interface-web-library/status-badge/type";

export interface ProgressBarProperties {
  /** What progresses ("Tasks Done"): the bar's name, shown above it unless `hideLabel`. */
  label: string;
  /** How far it is, from 0 to `max`; none while it can't be told (the bar is busy and slides). */
  value?: number;
  /** 100 unless told. */
  max?: number;
  /** The value in words ("3 of 4"), shown beside the label and read aloud; the percentage unless told. */
  valueText?: string;
  /** The fill's color: `accent` unless told. */
  tone?: StatusTone;
  /** Keeps the label for screen readers only. */
  hideLabel?: boolean;
  className?: string;
}
