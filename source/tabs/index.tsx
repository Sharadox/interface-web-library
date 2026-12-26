"use client";
import Link from "next/link";
import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { classNames } from "@sharadox/web-library/class-name";
import { useScrollFade } from "@sharadox/interface-web-library/scroll-fade";
import styles from "./index.module.scss";
import type { TabItem, TabsProperties } from "@sharadox/interface-web-library/tabs/type";

/** A tab's words, with its count or badge. */
const content = (tab: TabItem) => (
  <>
    <span className={styles.label}>{tab.label}</span>
    {tab.count !== undefined && <span className={styles.count}>{tab.count}</span>}
    {tab.badge}
  </>
);

/**
 * Tabs: a row of tabs over their panels (the ARIA tabs pattern: the arrows, Home and End move and choose at once,
 * only the chosen tab is in the Tab order), with a line that glides under the chosen one. With `href` on the tabs,
 * a navigation of links instead (an area menu), the current one marked. Too wide for the screen, the row scrolls on
 * its own, its scrollbar styled, the edge with more tabs past it faded (`useScrollFade`).
 *
 * @example
 * <Tabs label="Job" tabs={[{ value: "items", label: "Items", count: 3, panel: <ItemList /> }]} />
 * <Tabs label="Areas" value="feed" tabs={[{ value: "feed", label: "Feed", href: "/en/feed" }]} />
 */
export function Tabs({ label, tabs, value, defaultValue, onChange, keepMounted, className }: TabsProperties) {
  const generated = useId();
  const [own, setOwn] = useState(defaultValue ?? tabs[0]?.value);
  const chosen = value ?? own;
  const row = useRef<HTMLDivElement>(null);
  useScrollFade(row);
  const [place, setPlace] = useState({ left: 0, width: 0 });
  const links = tabs.some((tab) => tab.href !== undefined);
  const chosenIndex = Math.max(
    0,
    tabs.findIndex((tab) => tab.value === chosen),
  );

  useLayoutEffect(() => {
    const measure = () => {
      const element = row.current!.querySelector<HTMLElement>("[data-chosen]");
      setPlace({ left: element!.offsetLeft, width: element!.offsetWidth });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [chosen, tabs]);

  const choose = (index: number) => {
    const tab = tabs[index]!;
    setOwn(tab.value);
    onChange?.(tab.value);
  };
  const keyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const last = tabs.length - 1;
    const moves: Record<string, number> = {
      ArrowRight: chosenIndex === last ? 0 : chosenIndex + 1,
      ArrowLeft: chosenIndex === 0 ? last : chosenIndex - 1,
      Home: 0,
      End: last,
    };
    if (!(event.key in moves)) return;
    event.preventDefault();
    choose(moves[event.key]!);
    row.current!.querySelectorAll<HTMLElement>("[role=tab]")[moves[event.key]!]!.focus();
  };

  const indicator = (
    <span
      data-part="indicator"
      className={styles.indicator}
      aria-hidden="true"
      style={{ "--tab-left": `${place.left}px`, "--tab-width": `${place.width}px` } as CSSProperties}
    />
  );

  if (links)
    return (
      <nav aria-label={label} className={classNames(styles.tabs, className)}>
        <div ref={row} className={styles.row}>
          {tabs.map((tab, index) => (
            <Link
              key={tab.value}
              href={tab.href!}
              className={styles.tab}
              aria-current={index === chosenIndex ? "page" : undefined}
              data-chosen={index === chosenIndex ? "" : undefined}
            >
              {content(tab)}
            </Link>
          ))}
          {indicator}
        </div>
      </nav>
    );

  const tabId = (index: number) => `${generated}-tab-${index}`;
  const panelId = (index: number) => `${generated}-panel-${index}`;
  return (
    <div className={classNames(styles.tabs, className)}>
      <div ref={row} role="tablist" aria-label={label} className={styles.row}>
        {tabs.map((tab, index) => (
          <button
            key={tab.value}
            id={tabId(index)}
            type="button"
            role="tab"
            className={styles.tab}
            aria-selected={index === chosenIndex}
            aria-controls={panelId(index)}
            tabIndex={index === chosenIndex ? 0 : -1}
            data-chosen={index === chosenIndex ? "" : undefined}
            onClick={() => choose(index)}
            onKeyDown={keyDown}
          >
            {content(tab)}
          </button>
        ))}
        {indicator}
      </div>
      {tabs.map(
        (tab, index) =>
          (keepMounted || index === chosenIndex) && (
            <div
              key={tab.value}
              id={panelId(index)}
              role="tabpanel"
              aria-labelledby={tabId(index)}
              hidden={index !== chosenIndex}
              tabIndex={0}
              className={styles.panel}
            >
              {tab.panel}
            </div>
          ),
      )}
    </div>
  );
}
