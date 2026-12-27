import type { ReactNode } from "react";

export interface TipProperties {
  /** The tip itself. */
  text: string;
  /** The button's name ("What's this?"). */
  label: string;
  /** What the button shows instead of the question mark (a badge); `label` still names it. */
  children?: ReactNode;
}
