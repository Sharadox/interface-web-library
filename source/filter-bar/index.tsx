"use client";
import { useId, useRef } from "react";
import { Icon } from "@sharadox/icon-web-library/icon";
import { classNames } from "@sharadox/web-library/class-name";
import styles from "./index.module.scss";
import type { FilterBarProperties } from "@sharadox/interface-web-library/filter-bar/type";

/**
 * A list's search and filters: a search field (a search icon and, once typed in, a clear button as sections of
 * their own; Escape clears it too) and filter chips that toggle on and off (outlined, filled once on, with their
 * counts), several at once or `single`, and Clear Filters once any is on. On a phone the chips scroll sideways.
 *
 * @example
 * <FilterBar words={words} search={search} onSearchChange={setSearch} chips={[{ value: "draft", label: "Drafts", count: 4 }]} selected={states} onSelectedChange={setStates} />
 */
export function FilterBar({
  words,
  search = "",
  onSearchChange,
  chips = [],
  selected = [],
  onSelectedChange,
  single,
  className,
}: FilterBarProperties) {
  const inputId = useId();
  const input = useRef<HTMLInputElement>(null);
  const toggle = (value: string) => {
    const on = selected.includes(value);
    onSelectedChange?.(on ? selected.filter((chosen) => chosen !== value) : single ? [value] : [...selected, value]);
  };
  return (
    <div className={classNames(styles.bar, className)}>
      {onSearchChange && (
        <div className={styles.search}>
          <label htmlFor={inputId} className={styles.hidden}>
            {words.search}
          </label>
          <span className={styles.prefix} aria-hidden="true">
            <Icon name="search" />
          </span>
          <input
            ref={input}
            id={inputId}
            type="search"
            className={styles.input}
            value={search}
            placeholder={words.searchPlaceholder}
            onChange={(event) => onSearchChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") onSearchChange("");
            }}
          />
          {search && (
            <button
              type="button"
              className={styles.clear}
              aria-label={words.searchClear}
              onClick={() => {
                onSearchChange("");
                input.current!.focus();
              }}
            >
              <Icon name="close" />
            </button>
          )}
        </div>
      )}
      {chips.length > 0 && (
        <div role="group" aria-label={words.filters} className={styles.chips}>
          {chips.map((chip) => (
            <button
              key={chip.value}
              type="button"
              className={styles.chip}
              aria-pressed={selected.includes(chip.value)}
              onClick={() => toggle(chip.value)}
            >
              <Icon name="check" className={styles.check} />
              {chip.label}
              {chip.count !== undefined && <span className={styles.count}>{chip.count}</span>}
            </button>
          ))}
          {selected.length > 0 && (
            <button type="button" className={styles.reset} onClick={() => onSelectedChange?.([])}>
              {words.filtersClear}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
