"use client";
import { useEffect, useRef, useState, type FocusEvent, type PointerEvent } from "react";
import { classNames } from "@sharadox/web-library/class-name";
import { fitButtons } from "@sharadox/interface-web-library/button-fit";
import styles from "./index.module.scss";
import type { ButtonGroupProperties } from "@sharadox/interface-web-library/button-group/type";

/** A tip's words and where it sits, from the group's top start corner (its middle bottom over the button). */
interface ShownTip {
  /** The button it names: its words are followed while the tip shows. */
  button: Element;
  text: string;
  left: number;
  top: number;
}

/**
 * A group of buttons (a card's actions, a row of tools) whose words never wrap: on one row (or rows, with `wrap`)
 * while they fit, and when they don't (a narrow card, a phone, long Portuguese words), the buttons with an icon show
 * only it, their words staying their accessible names and showing as a tip on hover and on keyboard focus (Escape
 * hides it), following them when they change. It measures itself as its room changes (`fitButtons`). The interface's `Card` puts its `action` in one.
 *
 * @example
 * <ButtonGroup><Button icon="chevron-down">Show Locations</Button><Button icon="qr-code">Print Labels</Button></ButtonGroup>
 */
export function ButtonGroup({ children, wrap = false, className, ...rest }: ButtonGroupProperties) {
  const group = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<ShownTip | null>(null);
  useEffect(() => {
    const element = group.current!;
    let frame = 0;
    // In the next frame, before it is drawn: never inside the observer's own call, which would loop.
    const fit = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => fitButtons(element));
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(element);
    observer.observe(element.parentElement!);
    window.addEventListener("resize", fit);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", fit);
    };
  }, []);
  const shownButton = tip?.button;
  useEffect(() => {
    if (!shownButton) return;
    // The words can change while the tip shows (Show Locations becomes Hide Locations on a click): follow them.
    const label = shownButton.querySelector("[data-button-label]")!;
    const observer = new MutationObserver(() =>
      setTip((current) => current && { ...current, text: label.textContent! }),
    );
    observer.observe(label, { childList: true, characterData: true, subtree: true });
    return () => observer.disconnect();
  }, [shownButton]);
  const show = (event: PointerEvent | FocusEvent) => {
    const element = group.current!;
    const button = (event.target as Element).closest("[data-button-icon]");
    if (!button || element.getAttribute("data-fit") !== "icon") return setTip(null);
    const box = button.getBoundingClientRect();
    const frame = element.getBoundingClientRect();
    setTip({
      button,
      text: button.querySelector("[data-button-label]")!.textContent!,
      left: (box.left + box.right) / 2 - frame.left,
      top: box.top - frame.top - 8,
    });
  };
  const hide = () => setTip(null);
  return (
    <div
      role="group"
      {...rest}
      ref={group}
      data-button-group=""
      data-wrap={wrap || undefined}
      className={classNames(styles.group, className)}
      onPointerOver={show}
      onPointerOut={hide}
      onFocus={show}
      onBlur={hide}
      onKeyDown={(event) => {
        if (event.key === "Escape") hide();
      }}
    >
      {children}
      {tip && (
        <span role="tooltip" className={styles.tip} style={{ left: `${tip.left}px`, top: `${tip.top}px` }}>
          {tip.text}
        </span>
      )}
    </div>
  );
}
