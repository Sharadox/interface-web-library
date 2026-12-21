"use client";
import { useCallback, useId, useRef, useState } from "react";
import { Icon } from "@sharadox/icon-web-library/icon";
import { classNames } from "@sharadox/web-library/class-name";
import { clampIsoDate, todayIsoDate } from "@sharadox/interface-web-library/calendar-date";
import { DatePopup } from "@sharadox/interface-web-library/date-popup";
import { DateTextInput } from "@sharadox/interface-web-library/date-text-input";
import { MonthGrid } from "@sharadox/interface-web-library/month-grid";
import styles from "./index.module.scss";
import type { DateFieldProperties } from "@sharadox/interface-web-library/date-field/type";

/**
 * A labelled date field in the text field's look: typed as the reader's language writes dates, or picked from the
 * interface's own month grid (never the browser's picker), opened by the calendar button, its own section of the
 * field. The keyboard works the grid as the ARIA practices' date picker does; Escape closes it, the focus going
 * back to the button. With a `name`, the ISO date (`yyyy-mm-dd`) goes in a hidden field for forms.
 *
 * @example
 * <DateField label="Delivery" name="delivery" locale="pt" words={{ chooseDate: "Escolher Data", previousMonth: "Mês Anterior", nextMonth: "Mês Seguinte" }} />
 */
export function DateField({
  label,
  words,
  locale,
  value,
  defaultValue,
  onChange,
  name,
  min,
  max,
  weekStart,
  today,
  placeholder,
  hint,
  error,
  disabled,
  required,
  id,
  className,
}: DateFieldProperties) {
  const generated = useId();
  const inputId = id ?? generated;
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;
  const [own, setOwn] = useState(defaultValue ?? "");
  const chosen = value ?? own;
  const [focused, setFocused] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  const change = (iso: string) => {
    setOwn(iso);
    onChange?.(iso);
  };
  const close = useCallback((returnFocus: boolean) => {
    setFocused(null);
    if (returnFocus) button.current!.focus();
  }, []);
  const toggle = () => {
    if (focused) return close(false);
    setFocused(clampIsoDate(chosen || today || todayIsoDate(), min, max));
  };

  return (
    <div ref={root} className={classNames(styles.field, className)}>
      <label htmlFor={inputId} className={styles.label}>
        {label}
      </label>
      <span className={classNames(styles.group, error && styles.invalid)}>
        <DateTextInput
          id={inputId}
          className={styles.input}
          value={chosen}
          onChange={change}
          locale={locale}
          min={min}
          max={max}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : hint ? hintId : undefined}
        />
        <button
          ref={button}
          type="button"
          className={styles.button}
          aria-label={words.chooseDate}
          aria-haspopup="dialog"
          aria-expanded={focused !== null}
          disabled={disabled}
          onClick={toggle}
        >
          <Icon name="calendar" />
        </button>
      </span>
      {name && <input type="hidden" name={name} value={chosen} />}
      {hint && !error && (
        <span id={hintId} className={styles.hint}>
          {hint}
        </span>
      )}
      {error && (
        <span id={errorId} className={styles.error} role="alert">
          {error}
        </span>
      )}
      {focused && (
        <DatePopup label={words.chooseDate} anchor={root} onClose={close}>
          <MonthGrid
            focused={focused}
            onFocusChange={setFocused}
            onChoose={(iso) => {
              change(iso);
              close(true);
            }}
            mark={(iso) => (iso === chosen ? "selected" : undefined)}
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
