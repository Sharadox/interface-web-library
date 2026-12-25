"use client";
import Link from "next/link";
import { useEffect, useId, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { Icon } from "@sharadox/icon-web-library/icon";
import { Dialog } from "@sharadox/interface-web-library/dialog";
import { classNames } from "@sharadox/web-library/class-name";
import styles from "./index.module.scss";
import type { CommandSearchGroup, CommandSearchProperties } from "@sharadox/interface-web-library/command-search/type";

/** How long typing must pause before the search is asked. */
const PAUSE_MILLISECONDS = 150;

const never = () => () => {};
/** A Mac's keyboard names the shortcut ⌘ K; every other, and the server, Ctrl K. */
const macShortcut = () => /mac/i.test(navigator.platform);

/**
 * Search that opens anything: a button (and Ctrl+K, Cmd+K on a Mac, from anywhere) opens a dialog with one field;
 * what is typed is searched as typing pauses, and the results show by kind, each a link (a number, a name, or an
 * action such as "Add Job"). The arrows move through every result (wrapping), Enter opens the one marked, a click
 * opens any; opening one closes the search. Before anything is typed, the suggestions show. The application's
 * `search` decides what is found, so the results follow what the account may see.
 *
 * @example
 * <CommandSearch words={words} suggestions={[{ key: "action", label: "Actions", results: [{ key: "job-add", label: "Add Job", href: "/en/job#add", icon: "plus" }] }]}
 *   search={async (query, signal) => (await fetch(`/api/search?query=${encodeURIComponent(query)}`, { signal })).json()} />
 */
export function CommandSearch({
  words,
  search,
  suggestions = [],
  shortcut = true,
  compact,
  className,
}: CommandSearchProperties) {
  const id = useId();
  const mac = useSyncExternalStore(never, macShortcut, () => false);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [found, setFound] = useState<readonly CommandSearchGroup[]>();
  const [searching, setSearching] = useState(false);
  const [active, setActive] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  const asked = useRef<AbortController>(null);
  const field = useRef<HTMLInputElement>(null);
  // Open, the field takes the focus (after the dialog's own, which goes to its first button).
  useEffect(() => {
    if (open) field.current!.focus();
  }, [open]);

  useEffect(() => {
    if (!shortcut) return;
    const keyDown = (event: globalThis.KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", keyDown);
    return () => window.removeEventListener("keydown", keyDown);
  }, [shortcut]);

  const typed = query.trim();
  useEffect(() => {
    if (!typed) return;
    const timer = setTimeout(() => {
      asked.current?.abort();
      const controller = new AbortController();
      asked.current = controller;
      search(typed, controller.signal)
        .catch((): CommandSearchGroup[] => [])
        .then((groups) => {
          if (controller.signal.aborted) return;
          setFound(groups);
          setSearching(false);
          setActive(0);
        });
    }, PAUSE_MILLISECONDS);
    return () => clearTimeout(timer);
  }, [typed, search]);

  const groups = (typed ? (found ?? []) : suggestions).filter((group) => group.results.length > 0);
  const results = groups.flatMap((group) => group.results);
  // Where each group's results start among them all (the arrows go through every result, group after group).
  const starts = groups.map((_, place) => groups.slice(0, place).reduce((sum, group) => sum + group.results.length, 0));
  const optionId = (index: number) => `${id}-option-${index}`;

  const change = (value: string) => {
    setQuery(value);
    setActive(0);
    if (value.trim()) setSearching(true);
    else {
      asked.current?.abort();
      setSearching(false);
      setFound(undefined);
    }
  };
  const close = () => {
    setOpen(false);
    change("");
  };
  const keyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (results.length === 0) return;
    const moves: Record<string, number> = {
      ArrowDown: (active + 1) % results.length,
      ArrowUp: (active - 1 + results.length) % results.length,
    };
    if (event.key in moves) {
      event.preventDefault();
      setActive(moves[event.key]!);
    } else if (event.key === "Enter") {
      event.preventDefault();
      list.current!.querySelector<HTMLElement>(`#${CSS.escape(optionId(active))}`)!.click();
    }
  };

  return (
    <>
      <button
        type="button"
        className={classNames(styles.trigger, className)}
        aria-label={compact ? words.open : undefined}
        aria-haspopup="dialog"
        data-compact={compact ? "" : undefined}
        onClick={() => setOpen(true)}
      >
        <Icon name="search" className={styles.icon} />
        {!compact && (
          <>
            <span className={styles.words}>{words.open}</span>
            {shortcut && <kbd className={styles.key}>{mac ? "⌘ K" : "Ctrl K"}</kbd>}
          </>
        )}
      </button>
      <Dialog open={open} onClose={close} title={words.title} closeLabel={words.close} wide>
        <div className={styles.search}>
          <span className={styles.field}>
            <Icon name="search" className={styles.icon} />
            <input
              type="search"
              role="combobox"
              aria-label={words.title}
              aria-expanded={results.length > 0}
              aria-controls={`${id}-list`}
              aria-autocomplete="list"
              aria-activedescendant={results.length > 0 ? optionId(active) : undefined}
              placeholder={words.placeholder}
              value={query}
              ref={field}
              autoComplete="off"
              spellCheck={false}
              onChange={(event) => change(event.target.value)}
              onKeyDown={keyDown}
            />
          </span>
          <span role="status" className={styles.status}>
            {searching ? words.loading : ""}
          </span>
          <div ref={list} id={`${id}-list`} role="listbox" aria-label={words.results} className={styles.list}>
            {groups.map((group, place) => (
              <div key={group.key} role="group" aria-label={group.label} className={styles.group}>
                <span className={styles.heading} aria-hidden="true">
                  {group.label}
                </span>
                {group.results.map((result, offset) => {
                  const mine = starts[place]! + offset;
                  return (
                    <Link
                      key={result.key}
                      id={optionId(mine)}
                      href={result.href}
                      role="option"
                      aria-selected={mine === active}
                      tabIndex={-1}
                      className={styles.option}
                      onMouseMove={() => setActive(mine)}
                      onClick={close}
                    >
                      <Icon name={result.icon ?? "chevron-end"} className={styles.icon} />
                      <span className={styles.text}>
                        <span className={styles.label}>{result.label}</span>
                        {result.description && <span className={styles.description}>{result.description}</span>}
                      </span>
                    </Link>
                  );
                })}
              </div>
            ))}
          </div>
          {typed && !searching && results.length === 0 && <p className={styles.empty}>{words.empty}</p>}
        </div>
      </Dialog>
    </>
  );
}
