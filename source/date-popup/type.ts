import type { ReactNode, RefObject } from "react";

export interface DatePopupProperties {
  /** What the popup is for ("Choose a Date"), read by screen readers. */
  label: string;
  /** The field it belongs to: a press inside it doesn't close the popup. */
  anchor: RefObject<HTMLElement | null>;
  /** Closes it: `returnFocus` is true after Escape (the focus goes back to the field's button). */
  onClose: (returnFocus: boolean) => void;
  children: ReactNode;
}
