"use client";
import { useCallback, useId, useRef, useState } from "react";
import { Icon } from "@sharadox/icon-web-library/icon";
import { classNames } from "@sharadox/web-library/class-name";
import { clampIsoDate, todayIsoDate } from "@sharadox/interface-web-library/calendar-date";
import { DatePopup } from "@sharadox/interface-web-library/date-popup";
import { DateTextInput } from "@sharadox/interface-web-library/date-text-input";
import { MonthGrid } from "@sharadox/interface-web-library/month-grid";
import styles from "./index.module.scss";
import type { DayMark } from "@sharadox/interface-web-library/month-grid/type";
import type { DateRangeProperties, DateRangeValue } from "@sharadox/interface-web-library/date-range/type";

const EMPTY: DateRangeValue = { start: "", end: "" };

/**
 * A range of days in one field: a start and an end, typed as the reader's language writes dates or picked in one
 * month grid (the first day picked is the start, the second the end, in either order), the days between previewed
 * under the pointer or the keyboard. With a `name`, the two ISO dates go in hidden fields for forms.
 *
 * @example
 * <DateRange label="Absence" name="absence" locale="pt" words={words} />
 */
export function DateRange({
  label,
  words,
  locale,
  value,
  defaultValue,
  onChange,
  name,
  startName = name && `${name}-start`,
  endName = name && `${name}-end`,
  min,
  max,
  weekStart,
  today,
  placeholder,
  hint,
  error,
  disabled,
  className,
}: DateRangeProperties) {
  const labelId = useId();
  const [own, setOwn] = useState(defaultValue ?? EMPTY);
  const range = value ?? own;
  const [focused, setFocused] = useState<string | null>(null);
  // The first day picked while the second is awaited, and the day under the pointer.
  const [anchor, setAnchor] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  const change = (next: DateRangeValue) => {
    setOwn(next);
    onChange?.(next);
  };
  const close = useCallback((returnFocus: boolean) => {
    setFocused(null);
    setAnchor(null);
    if (returnFocus) button.current!.focus();
  }, []);
  const toggle = () => {
    if (focused) return close(false);
    setFocused(clampIsoDate(range.start || today || todayIsoDate(), min, max));
  };
  const choose = (iso: string) => {
    if (anchor === null) {
      setAnchor(iso);
      return change({ start: iso, end: "" });
    }
    change(iso < anchor ? { start: iso, end: anchor } : { start: anchor, end: iso });
    close(true);
  };
  // While the end is awaited, the day under the pointer (else the keyboard's) is previewed as the other end.
  const other = anchor === null ? null : (hovered ?? focused!);
  const [first, last] =
    other === null ? [range.start, range.end] : other < anchor! ? [other, anchor!] : [anchor!, other];
  const mark = (iso: string): DayMark | undefined =>
    iso === first ? "start" : iso === last ? "end" : first && last && iso > first && iso < last ? "inside" : undefined;

  return (
    <div ref={root} role="group" aria-labelledby={labelId} className={classNames(styles.field, className)}>
      <span id={labelId} className={styles.label}>
        {label}
      </span>
      <span className={classNames(styles.group, error && styles.invalid)}>
        <DateTextInput
          aria-label={words.start}
          className={styles.input}
          value={range.start}
          onChange={(start) => change({ ...range, start })}
          locale={locale}
          min={min}
          max={max}
          placeholder={placeholder}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
        />
        <span className={styles.separator} aria-hidden="true">
          –
        </span>
        <DateTextInput
          aria-label={words.end}
          className={styles.input}
          value={range.end}
          onChange={(end) => change({ ...range, end })}
          locale={locale}
          min={min}
          max={max}
          placeholder={placeholder}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
        />
        <button
          ref={button}
          type="button"
          className={styles.button}
          aria-label={words.chooseDates}
          aria-haspopup="dialog"
          aria-expanded={focused !== null}
          disabled={disabled}
          onClick={toggle}
        >
          <Icon name="calendar" />
        </button>
      </span>
      {startName && <input type="hidden" name={startName} value={range.start} />}
      {endName && <input type="hidden" name={endName} value={range.end} />}
      {hint && !error && <span className={styles.hint}>{hint}</span>}
      {error && (
        <span className={styles.error} role="alert">
          {error}
        </span>
      )}
      {focused && (
        <DatePopup label={words.chooseDates} anchor={root} onClose={close}>
          <MonthGrid
            focused={focused}
            onFocusChange={setFocused}
            onChoose={choose}
            onHover={setHovered}
            mark={mark}
            locale={locale}
            weekStart={weekStart}
            min={min}
            max={max}
            today={today}
            words={words}
            autoFocus
          />
        </DatePopup>
      )}
    </div>
  );
}
