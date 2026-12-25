import type { ReactNode } from "react";

/** One column: its key, its header's words (Title Case), what its cell shows, and how it sorts and sits. */
export interface DataTableColumn<Row> {
  key: string;
  label: string;
  cell: (row: Row) => ReactNode;
  /** Its header sorts the table (on the client with `compare`, else through `onSortChange`). */
  sortable?: boolean;
  /** How two rows compare for this column, for sorting on the client (an ascending order). */
  compare?: (first: Row, second: Row) => number;
  /** `start` (the default), `center` or `end` (amounts). */
  align?: "start" | "center" | "end";
  /** Its width on the table, any CSS length ("120px"). */
  width?: string;
  /** Long text (a title) wraps on several lines, at least 16 characters wide, so the other columns stay in sight. */
  wrap?: boolean;
}

/** The order of a table: the column and the direction. */
export interface DataTableSort {
  key: string;
  direction: "ascending" | "descending";
}

/** The table's words, in the reader's language. */
export interface DataTableWords {
  /** The header of the actions' column ("Actions"). */
  actions: string;
  /** Read aloud while rows are on their way ("Loading Jobs…"). */
  loading: string;
  /** The cards' sort select ("Sort By"), and its two directions ("Ascending", "Descending"). */
  sortBy: string;
  ascending: string;
  descending: string;
}

export interface DataTableProperties<Row> {
  /** What the table holds ("Jobs"): its name for screen readers. */
  caption: string;
  columns: readonly DataTableColumn<Row>[];
  /** The rows (undefined while the first page is on its way: skeleton rows show). */
  rows: readonly Row[] | undefined;
  /** A row's key. */
  identify: (row: Row) => string;
  words: DataTableWords;
  /** The column heading each card on a phone (the first one by default). */
  primary?: string;
  /** The sort, when the parent keeps it (sorting on the server; null: unsorted); otherwise the table sorts itself. */
  sort?: DataTableSort | null;
  onSortChange?: (sort: DataTableSort) => void;
  /** A row's actions: buttons, or an `ActionMenu`. */
  actions?: (row: Row) => ReactNode;
  /** Opens a row: its primary cell becomes a button, and a click anywhere on the row opens it. */
  onRowSelect?: (row: Row) => void;
  /** Where a row leads: its primary cell becomes a link (never prefetched when it is a stored file's, `/file/…`). */
  rowHref?: (row: Row) => string;
  /** The next page is on its way (`usePagedList`'s `loading`): skeleton rows follow the rows. */
  loading?: boolean;
  /** How many skeleton rows (3 by default). */
  loadingRows?: number;
  /** The mark that asks for the next page (`usePagedList`'s `sentinel`), after the rows. */
  sentinel?: ReactNode;
  /** `comfortable` (the default) or `compact`: shorter rows, more of them in sight. */
  density?: "comfortable" | "compact";
  /** What shows instead when there are no rows (an `EmptyState`). */
  empty?: ReactNode;
  className?: string;
}
