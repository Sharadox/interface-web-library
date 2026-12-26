import type { ReactNode } from "react";

export interface SectionProperties {
  /** The element id a side menu glides to (`payments`). */
  id?: string;
  title: string;
  /**
   * What the section is, under its title, in plain words (the owner's rule): required; `null` only when the title is
   * hidden or the content names itself.
   */
  description: ReactNode;
  /** The Add or primary action, in the heading's row at its end (full width under the line on a phone). */
  action?: ReactNode;
  /** 2, a page's section (the display face), or 3, a sub-section of one (the sub-heading's look). */
  level?: 2 | 3;
  /** The title only for screen readers (content that names itself); the action keeps its row. */
  hideTitle?: boolean;
  className?: string;
  children?: ReactNode;
}

export interface SectionActionProperties {
  children: ReactNode;
}
