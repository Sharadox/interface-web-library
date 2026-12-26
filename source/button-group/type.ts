import type { HTMLAttributes, ReactNode } from "react";

/** A group of buttons: one row, their words shown while they fit, else only their icons (with a tip). */
export interface ButtonGroupProperties extends HTMLAttributes<HTMLDivElement> {
  /** The buttons. */
  children: ReactNode;
  /** Lets the buttons go onto several rows (each keeping its words on one line) before any shows only its icon. */
  wrap?: boolean;
}
