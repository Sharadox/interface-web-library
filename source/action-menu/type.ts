import type { IconName } from "@sharadox/icon-web-library/icon/type";

/** One action of the menu: its key, its words (Title Case), an icon, `danger` for what can't be undone, and what it does. */
export interface ActionMenuItem {
  key: string;
  label: string;
  icon?: IconName;
  tone?: "danger";
  disabled?: boolean;
  onSelect: () => void;
}

export interface ActionMenuProperties {
  /** The button's words, read aloud ("More for Job 12"); the button shows three dots. */
  label: string;
  items: readonly ActionMenuItem[];
  className?: string;
}
