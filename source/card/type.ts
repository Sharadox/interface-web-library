import type { ReactNode } from "react";

export interface CardProperties {
  title?: string;
  description?: ReactNode;
  /** `danger`: for what can't be undone. */
  tone?: "danger";
  /**
   * A button before the content (Edit, Add, Remove): beside it, centered on the card's height; on a phone under the
   * heading, before what the card lists.
   */
  action?: ReactNode;
  children?: ReactNode;
}
