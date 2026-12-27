"use client";
import { useId, useState } from "react";
import { Icon } from "@sharadox/icon-web-library/icon";
import styles from "./index.module.scss";
import type { TipProperties } from "@sharadox/interface-web-library/tip/type";

/**
 * A small question mark beside a label that shows a tip on hover, on keyboard focus, or on a tap (phones). Escape
 * hides it. The button is described by the tip, so screen readers hear it too. Given `children`, the button shows
 * them instead of the question mark (a badge whose sentence is its tip), still named by `label`.
 *
 * @example
 * <label>Identifier <Tip label="What's this?" text="Like a username…" /></label>
 */
export function Tip({ text, label, children }: TipProperties) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <span className={styles.tip} onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        className={children === undefined ? styles.button : styles.trigger}
        aria-label={label}
        aria-describedby={id}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={(event) => {
          if (event.key === "Escape") setOpen(false);
        }}
      >
        {children === undefined ? <Icon name="question" /> : children}
      </button>
      <span id={id} role="tooltip" className={styles.bubble} hidden={!open}>
        {text}
      </span>
    </span>
  );
}
