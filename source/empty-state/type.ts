import type { ReactNode } from "react";
import type { IconName } from "@sharadox/icon-web-library/icon/type";

export interface EmptyStateProperties {
  /** A picture of what is missing. */
  icon?: IconName;
  /** What is missing, in Title Case ("No Supplier Orders"). */
  title: string;
  /** What will bring something here, or what to do. */
  description?: ReactNode;
  /** The way to add the first one (an Add button). */
  action?: ReactNode;
  /** The heading's level, so it fits the page's outline: 3 unless told. */
  headingLevel?: 2 | 3 | 4;
  /** Less room, inside a card or a table. */
  compact?: boolean;
  className?: string;
}
