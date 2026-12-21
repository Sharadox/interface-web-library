import type { ReactNode } from "react";

/** One tab: its value, its words (Title Case), an optional count or badge, and its panel, or where it leads. */
export interface TabItem {
  value: string;
  label: string;
  /** A number beside the words (how many items). */
  count?: number;
  /** Anything small beside the words instead (a `StatusBadge`). */
  badge?: ReactNode;
  /** What shows while the tab is chosen (tabs without `href`). */
  panel?: ReactNode;
  /** Where the tab leads: every tab with one makes the tabs a navigation of links (an area menu). */
  href?: string;
}

export interface TabsProperties {
  /** What the tabs are about, read aloud ("Job", "Areas"). */
  label: string;
  tabs: readonly TabItem[];
  /** The chosen tab, when the parent keeps it; otherwise `defaultValue` (or the first tab) starts it. */
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Keeps every panel mounted, the others hidden, so what is typed or open in them stays. */
  keepMounted?: boolean;
  className?: string;
}
