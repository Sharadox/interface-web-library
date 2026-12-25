"use client";
import { useId, useRef } from "react";
import { Icon } from "@sharadox/icon-web-library/icon";
import { classNames } from "@sharadox/web-library/class-name";
import styles from "./index.module.scss";
import type { FilterBarProperties } from "@sharadox/interface-web-library/filter-bar/type";

/**
 * A list's search and filters: a search field (a search icon and, once typed in, a clear button as sections of
 * their own; Escape clears it too) and filter chips that toggle on and off (outlined, filled once on, with their
 * counts, `aria-pressed`), several at once or `single`, and Clear Filters once any is on (unless `clearable` is false:
 * chips on by default, which clearing wouldn't change). The chips take as many lines as they
 * need. `disabled` accepts nothing (while the list's data is still on its way).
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
  clearable = true,
  disabled = false,
  className,
}: FilterBarProperties) {
  const inputId = useId();
  const input = useRef<HTMLInputElement>(null);
  const toggle = (value: string) => {
    const on = selected.includes(value);
    onSelectedChange?.(on ? selected.filter((chosen) => chosen !== value) : single ? [value] : [...selected, value]);
  };
  return (
    <div className={classNames(styles.bar, disabled && styles.disabled, className)}>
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
            disabled={disabled}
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
              disabled={disabled}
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
        <div role="group" aria-label={words.filters} aria-disabled={disabled || undefined} className={styles.chips}>
          {chips.map((chip) => (
            <button
              key={chip.value}
              type="button"
              className={styles.chip}
              disabled={disabled}
              aria-pressed={selected.includes(chip.value)}
              onClick={() => toggle(chip.value)}
            >
              <Icon name="check" className={styles.check} />
              {chip.label}
              {chip.count !== undefined && <span className={styles.count}>{chip.count}</span>}
            </button>
          ))}
          {clearable && selected.length > 0 && (
            <button type="button" className={styles.reset} disabled={disabled} onClick={() => onSelectedChange?.([])}>
              {words.filtersClear}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
