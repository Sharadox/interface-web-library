import type { HTMLAttributes, ReactNode } from "react";
import type { IconName } from "@sharadox/icon-web-library/icon/type";

/** A state's tone: `neutral` (draft, closed), `accent` (in progress), `success` (done, paid), `warning` (waiting, late) or `danger` (refused, overdue). */
export type StatusTone = "neutral" | "accent" | "success" | "warning" | "danger";

export interface StatusBadgeProperties extends HTMLAttributes<HTMLSpanElement> {
  /** `neutral` unless told. */
  tone?: StatusTone;
  /** An icon instead of the dot. */
  icon?: IconName;
  /** The state, in words and Title Case ("Waiting for Material"). */
  children: ReactNode;
}
