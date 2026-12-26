import type { ReactNode } from "react";
import type { IconName } from "@sharadox/icon-web-library/icon/type";
import type { StatusTone } from "@sharadox/interface-web-library/status-badge/type";

/** One event of a timeline. */
export interface TimelineItem {
  key: string;
  /** What happened, in Title Case ("Quotation Accepted"). */
  title: ReactNode;
  /** When, as a machine-readable time (ISO 8601). */
  time?: string;
  /** When, in the reader's words ("2 Dec, 09:30"); the time as given unless told. */
  timeText?: string;
  /** Who, why, what changed. */
  description?: ReactNode;
  /** An icon in its mark instead of the dot. */
  icon?: IconName;
  /** The mark's color: `neutral` unless told. */
  tone?: StatusTone;
}

export interface TimelineProperties {
  /** The list's name, read aloud ("History"). */
  label: string;
  /** The events, oldest first. */
  items: readonly TimelineItem[];
  /** Shows the newest first. */
  reversed?: boolean;
  className?: string;
}
