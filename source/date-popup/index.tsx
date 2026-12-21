"use client";
import { useEffect } from "react";
import styles from "./index.module.scss";
import type { DatePopupProperties } from "@sharadox/interface-web-library/date-popup/type";

/**
 * The panel a date field opens under itself, in the interface's look: a labelled, non-modal dialog that Escape
 * closes (the focus going back to the field) and a press anywhere outside the field closes.
 *
 * @example
 * {open && <DatePopup label="Choose a Date" anchor={field} onClose={close}><MonthGrid … /></DatePopup>}
 */
export function DatePopup({ label, anchor, onClose, children }: DatePopupProperties) {
  useEffect(() => {
    const outside = (event: PointerEvent) => {
      if (!anchor.current!.contains(event.target as Node)) onClose(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [anchor, onClose]);
  return (
    <div
      role="dialog"
      aria-label={label}
      className={styles.popup}
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        event.preventDefault();
        event.stopPropagation();
        onClose(true);
      }}
    >
      {children}
    </div>
  );
}
