/** One filter chip: its value, its words (Title Case) and an optional count of what it would show. */
export interface FilterChip {
  value: string;
  label: string;
  count?: number;
}

/** The filter bar's words, in the reader's language. */
export interface FilterBarWords {
  /** The search field's label, read aloud ("Search"). */
  search: string;
  /** Shown in the empty search field ("Number or Client"). */
  searchPlaceholder?: string;
  /** The button that empties the search ("Clear the Search"). */
  searchClear: string;
  /** The chips' group, read aloud ("Filters"). */
  filters: string;
  /** The button that turns every chip off ("Clear Filters"). */
  filtersClear: string;
}

export interface FilterBarProperties {
  words: FilterBarWords;
  /** The search, kept by the parent; without `onSearchChange` there is no search field. */
  search?: string;
  onSearchChange?: (search: string) => void;
  /** The filter chips; none: no chips. */
  chips?: readonly FilterChip[];
  /** The chips turned on, kept by the parent. */
  selected?: readonly string[];
  onSelectedChange?: (selected: string[]) => void;
  /** One chip at a time (turning one on turns the others off). */
  single?: boolean;
  /**
   * Whether Clear Filters shows once a chip is on (true by default). False when the chips on are a default that
   * clearing wouldn't change (the person's own, shown on until they choose others).
   */
  clearable?: boolean;
  /** Accepts nothing: the search and every chip are disabled (while the list's data is still on its way). */
  disabled?: boolean;
  className?: string;
}
