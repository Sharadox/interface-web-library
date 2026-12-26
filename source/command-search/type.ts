import type { IconName } from "@sharadox/icon-web-library/icon/type";

/** One thing the search found: its words (a number, a name, an action), a line about it, where it leads, an icon. */
export interface CommandSearchResult {
  key: string;
  label: string;
  description?: string;
  href: string;
  icon?: IconName;
}

/** The results of one kind (Jobs, Clients, Actions…) under its name; a group without results is left out. */
export interface CommandSearchGroup {
  key: string;
  label: string;
  results: readonly CommandSearchResult[];
}

/** The search's words, in the reader's language. */
export interface CommandSearchWords {
  /** The button that opens it ("Search"). */
  open: string;
  /** The dialog's title and the field's name ("Search Everything"). */
  title: string;
  /** Shown in the empty field ("Numbers, Names or Actions"). */
  placeholder: string;
  /** The dialog's close button ("Close"). */
  close: string;
  /** When nothing matches ("Nothing Found"). */
  empty: string;
  /** Read aloud while the search is on its way ("Searching…"). */
  loading: string;
  /** The list of results, read aloud ("Results"). */
  results: string;
}

export interface CommandSearchProperties {
  words: CommandSearchWords;
  /**
   * Finds what the query names, by kind (the application's own search: it decides what this account may see). A
   * newer query aborts the older one (`signal`); a refused search shows nothing found.
   */
  search: (query: string, signal: AbortSignal) => Promise<readonly CommandSearchGroup[]>;
  /** What shows before anything is typed (the common actions). */
  suggestions?: readonly CommandSearchGroup[];
  /** Ctrl+K (Cmd+K on a Mac) opens it from anywhere on the page (true by default). */
  shortcut?: boolean;
  /** The button shows only its icon (a folded side menu); its name is still `words.open`. */
  compact?: boolean;
  className?: string;
}
