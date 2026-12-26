import type { ReactNode } from "react";
import type { ActionMenuItem } from "@sharadox/interface-web-library/action-menu/type";
import type { TabItem } from "@sharadox/interface-web-library/tabs/type";

export interface DetailPanelProperties {
  /** What kind of thing it is, before its name, small ("Job"). */
  eyebrow?: string;
  /** Its name or number ("2026/1"); while it is on its way, a `SkeletonValue`. */
  title: ReactNode;
  /** What it is, in plain words, under the title. */
  description?: string;
  /** Its state (a `StatusBadge`). */
  status?: ReactNode;
  /** A line about it (its client, its dates). */
  meta?: ReactNode;
  /** The list it belongs to, as a link back ("Jobs"). */
  back?: { href: string; label: string };
  /** The actions used most, always in sight (one or two buttons). */
  actions?: ReactNode;
  /** Every other action, in a More menu (an `ActionMenu`). */
  more?: { label: string; items: readonly ActionMenuItem[] };
  /** What the tabs are about, read aloud ("Job 2026/1"). */
  tabsLabel: string;
  /** Its parts, one tab each (Overview, Tasks, Money…): only the chosen one shows, every one stays drawn. */
  tabs: readonly TabItem[];
  /** The tab chosen at first (when the address names none). */
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** The chosen tab is in the address (`#tasks`), so a link or a reload opens it (true by default). */
  hash?: boolean;
  className?: string;
}
