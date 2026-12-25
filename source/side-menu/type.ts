import type { ReactNode } from "react";
import type { IconName } from "@sharadox/icon-web-library/icon/type";

/** One link of the menu: its key, its words (Title Case), where it leads, its icon and an optional count. */
export interface SideMenuItem {
  key: string;
  label: string;
  href: string;
  /** What shows alone while the menu is collapsed (its words become its tip). */
  icon: IconName;
  /** The page it leads to is the one open (`aria-current="page"`). */
  current?: boolean;
  /** A number beside the words (things waiting there). */
  count?: number;
}

/** A group of links under its heading (Title Case); a group without links is left out. */
export interface SideMenuGroup {
  key: string;
  label: string;
  items: readonly SideMenuItem[];
}

/** The menu's words, in the reader's language. */
export interface SideMenuWords {
  /** The button that folds the menu to its icons ("Collapse the Menu"). */
  collapse: string;
  /** The button that opens it again ("Expand the Menu"). */
  expand: string;
}

export interface SideMenuProperties {
  /** What the menu is, read aloud ("Areas"). */
  label: string;
  groups: readonly SideMenuGroup[];
  words: SideMenuWords;
  /**
   * `side` (the default): a column beside the page, which folds to its icons; `full`: every link at full size, never
   * folding (inside a phone's full-screen menu).
   */
  look?: "side" | "full";
  /** Remembers the folded choice in the browser under this name (`localStorage`), across pages and visits. */
  memory?: string;
  /** Starts folded (when nothing is remembered). */
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Hears a tap on a link (a phone's menu closes). */
  onNavigate?: () => void;
  /** Shown above the groups (a search button). */
  top?: ReactNode;
  className?: string;
}
