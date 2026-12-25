"use client";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { Icon } from "@sharadox/icon-web-library/icon";
import { classNames } from "@sharadox/web-library/class-name";
import styles from "./index.module.scss";
import type { SideMenuProperties } from "@sharadox/interface-web-library/side-menu/type";

/** Every menu on the page that remembers its choice, told when one changes it (the browser tells other tabs). */
const listeners = new Set<() => void>();
const subscribe = (changed: () => void) => {
  listeners.add(changed);
  window.addEventListener("storage", changed);
  return () => {
    listeners.delete(changed);
    window.removeEventListener("storage", changed);
  };
};

/**
 * The menu of a large application's areas, down the side of the page: its links in named groups (a group with no
 * link is left out; with none at all, nothing is drawn), the open one marked, a count beside those with things
 * waiting. It folds to its icons, each showing its words as a tip on hover or keyboard focus, and remembers that
 * choice (`memory`). With `look="full"`, every link at full size and no folding, for a phone's full-screen menu. Put
 * it in a layout, so it stays while only the page changes.
 *
 * @example
 * <SideMenu label="Areas" memory="platform-menu" words={{ collapse: "Collapse the Menu", expand: "Expand the Menu" }}
 *   groups={[{ key: "work", label: "Work", items: [{ key: "job", label: "Jobs", href: "/en/job", icon: "wrench", current: true }] }]} />
 */
export function SideMenu({
  label,
  groups,
  words,
  look = "side",
  memory,
  defaultCollapsed = false,
  onCollapsedChange,
  onNavigate,
  top,
  className,
}: SideMenuProperties) {
  const [own, setOwn] = useState(defaultCollapsed);
  const stored = useSyncExternalStore(
    subscribe,
    () => (memory ? localStorage.getItem(memory) : null),
    () => null,
  );
  const shown = groups.filter((group) => group.items.length > 0);
  if (shown.length === 0) return null;
  const full = look === "full";
  const collapsed = !full && (stored ? stored === "collapsed" : own);
  const toggle = () => {
    const next = !collapsed;
    setOwn(next);
    if (memory) {
      localStorage.setItem(memory, next ? "collapsed" : "expanded");
      for (const changed of listeners) changed();
    }
    onCollapsedChange?.(next);
  };
  return (
    <div
      className={classNames(styles.menu, full && styles.full, className)}
      data-collapsed={collapsed ? "" : undefined}
    >
      {top && <div className={styles.top}>{top}</div>}
      <nav aria-label={label} className={styles.groups}>
        {shown.map((group) => (
          <div key={group.key} className={styles.group}>
            <span className={styles.heading} aria-hidden="true">
              {group.label}
            </span>
            <ul aria-label={group.label}>
              {group.items.map((item) => (
                <li key={item.key}>
                  <Link
                    href={item.href}
                    className={styles.link}
                    aria-current={item.current ? "page" : undefined}
                    data-tip={collapsed ? item.label : undefined}
                    onClick={onNavigate}
                  >
                    <Icon name={item.icon} className={styles.icon} />
                    <span className={styles.label}>{item.label}</span>
                    {item.count !== undefined && <span className={styles.count}>{item.count}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      {!full && (
        <button
          type="button"
          className={styles.toggle}
          aria-expanded={!collapsed}
          aria-label={collapsed ? words.expand : words.collapse}
          data-tip={collapsed ? words.expand : undefined}
          onClick={toggle}
        >
          <Icon name={collapsed ? "chevron-bar-end" : "chevron-bar-start"} />
          <span className={styles.label}>{collapsed ? words.expand : words.collapse}</span>
        </button>
      )}
    </div>
  );
}
