"use client";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Icon } from "@sharadox/icon-web-library/icon";
import { classNames } from "@sharadox/web-library/class-name";
import styles from "./index.module.scss";
import type { ActionMenuProperties } from "@sharadox/interface-web-library/action-menu/type";

/**
 * A "more" button (three dots) opening a short menu of actions, as the ARIA menu button pattern says: the arrows
 * (skipping what is disabled, wrapping), Home and End move, Enter or a click does the action, Escape, Tab or a click
 * outside closes it, and the focus comes back to the button.
 *
 * @example
 * <ActionMenu label="More for Job 12" items={[{ key: "delete", label: "Delete", icon: "trash", tone: "danger", onSelect: remove }]} />
 */
export function ActionMenu({ label, items, className }: ActionMenuProperties) {
  const menuId = useId();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const enabled = items.flatMap((item, index) => (item.disabled ? [] : [index]));

  useEffect(() => {
    if (open) menu.current!.querySelectorAll<HTMLElement>("[role=menuitem]")[active]!.focus();
  }, [open, active]);
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!root.current!.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  const show = (index: number) => {
    setActive(index);
    setOpen(true);
  };
  const close = () => {
    setOpen(false);
    button.current!.focus();
  };
  const choose = (index: number) => {
    if (items[index]!.disabled) return;
    close();
    items[index]!.onSelect();
  };

  const buttonKeyDown = (event: KeyboardEvent) => {
    const starts: Record<string, number> = {
      ArrowDown: enabled[0]!,
      Enter: enabled[0]!,
      " ": enabled[0]!,
      ArrowUp: enabled.at(-1)!,
    };
    if (!(event.key in starts)) return;
    event.preventDefault();
    show(starts[event.key]!);
  };
  const menuKeyDown = (event: KeyboardEvent) => {
    const position = enabled.indexOf(active);
    const moves: Record<string, number> = {
      ArrowDown: enabled[(position + 1) % enabled.length]!,
      ArrowUp: enabled[(position - 1 + enabled.length) % enabled.length]!,
      Home: enabled[0]!,
      End: enabled.at(-1)!,
    };
    if (event.key in moves) {
      event.preventDefault();
      setActive(moves[event.key]!);
    } else if (event.key === "Escape") {
      event.preventDefault();
      close();
    } else if (event.key === "Tab") setOpen(false);
    else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      choose(active);
    }
  };

  return (
    <div ref={root} className={classNames(styles.root, className)}>
      <button
        ref={button}
        type="button"
        className={styles.button}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => (open ? setOpen(false) : show(enabled[0]!))}
        onKeyDown={buttonKeyDown}
      >
        <Icon name="more-horizontal" />
      </button>
      {open && (
        <div ref={menu} id={menuId} role="menu" aria-label={label} className={styles.menu} onKeyDown={menuKeyDown}>
          {items.map((item, index) => (
            <button
              key={item.key}
              type="button"
              role="menuitem"
              tabIndex={-1}
              aria-disabled={item.disabled || undefined}
              className={classNames(styles.item, item.tone && styles[item.tone])}
              onClick={() => choose(index)}
            >
              {item.icon && <Icon name={item.icon} />}
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
