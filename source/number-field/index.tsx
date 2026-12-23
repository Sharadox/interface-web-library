"use client";
import { useId, useState, type KeyboardEvent } from "react";
import { Icon } from "@sharadox/icon-web-library/icon";
import { classNames } from "@sharadox/web-library/class-name";
import styles from "./index.module.scss";
import type { NumberFieldProperties } from "@sharadox/interface-web-library/number-field/type";

/** How many decimals a number is written with ("0.25" → 2). */
const decimalsOf = (number: number) => (String(number).split(".")[1] ?? "").length;

/**
 * A labelled number field (a spin button): typed the reader's way ("1234,5" in Portuguese), kept and sent as a plain
 * number as soon as it reads as one (typed, pasted or filled in: the parent's `onChange` and the form's value follow
 * at once), rounded to its decimals and brought within its limits, and shown that way on leaving it; the arrows, PageUp, PageDown, Home and
 * End move it, as do its − and + buttons. A unit before or after is a section of its own.
 *
 * @example
 * <NumberField label="Quantity" name="quantity" words={{ decrease: "Decrease", increase: "Increase" }} min={0} suffix="m" />
 */
export function NumberField({
  label,
  words,
  value,
  defaultValue = null,
  onChange,
  name,
  min,
  max,
  step = 1,
  decimals = decimalsOf(step),
  locale = "en",
  prefix,
  suffix,
  stepper = true,
  hint,
  error,
  disabled,
  placeholder,
  id,
  className,
}: NumberFieldProperties) {
  const generated = useId();
  const inputId = id ?? generated;
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;
  const [own, setOwn] = useState(defaultValue);
  const current = value === undefined ? own : value;
  // What is being typed, until the field is left (null: show the value).
  const [draft, setDraft] = useState<string | null>(null);

  const format = new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    useGrouping: false,
  });
  const parts = new Intl.NumberFormat(locale).formatToParts(12345.6);
  const group = parts.find((part) => part.type === "group")!.value;
  const decimal = parts.find((part) => part.type === "decimal")!.value;

  /** The number in its limits and decimals. */
  const settle = (number: number) => {
    const limited = Math.min(max ?? Infinity, Math.max(min ?? -Infinity, number));
    const power = 10 ** decimals;
    return Math.round(limited * power) / power;
  };
  const set = (next: number | null) => {
    setDraft(null);
    setOwn(next);
    onChange?.(next);
  };
  /** The typed text as a number: the reader's grouping left out, their decimal mark read as one. */
  const read = (text: string): number | null => {
    const plain = text.trim().replaceAll(group, "").replaceAll(/\s/g, "").replace(decimal, ".");
    if (plain === "") return null;
    const number = Number(plain);
    return Number.isFinite(number) ? settle(number) : current;
  };
  /** Text typed, pasted or filled in: kept as written, and its number (when it reads as one) sent at once. */
  const type = (text: string) => {
    setDraft(text);
    const number = read(text);
    if (number === current) return;
    setOwn(number);
    onChange?.(number);
  };
  const move = (amount: number) => {
    if (disabled) return;
    const base = draft === null ? current : read(draft);
    set(settle((base ?? min ?? 0) + amount));
  };

  const keyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const moves: Record<string, () => void> = {
      ArrowUp: () => move(step),
      ArrowDown: () => move(-step),
      PageUp: () => move(step * 10),
      PageDown: () => move(-step * 10),
      Home: () => min !== undefined && !disabled && set(min),
      End: () => max !== undefined && !disabled && set(max),
    };
    const action = moves[event.key];
    if (!action) return;
    event.preventDefault();
    action();
  };

  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(" ") || undefined;
  const shown = draft ?? (current === null ? "" : format.format(current));
  return (
    <div className={classNames(styles.field, className)}>
      <label htmlFor={inputId} className={styles.label}>
        {label}
      </label>
      <span className={classNames(styles.group, error && styles.invalid, disabled && styles.disabled)}>
        {prefix && (
          <span className={styles.section} aria-hidden="true">
            {prefix}
          </span>
        )}
        <input
          id={inputId}
          type="text"
          role="spinbutton"
          inputMode={decimals > 0 ? "decimal" : "numeric"}
          autoComplete="off"
          className={styles.input}
          value={shown}
          placeholder={placeholder}
          disabled={disabled}
          aria-valuenow={current ?? undefined}
          aria-valuetext={current === null ? undefined : format.format(current)}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          onChange={(event) => type(event.target.value)}
          onBlur={() => draft !== null && set(read(draft))}
          onKeyDown={keyDown}
        />
        {suffix && <span className={styles.section}>{suffix}</span>}
        {stepper && (
          <>
            <button
              type="button"
              tabIndex={-1}
              className={styles.button}
              aria-label={words.decrease}
              aria-controls={inputId}
              disabled={disabled || (min !== undefined && current !== null && current <= min)}
              onClick={() => move(-step)}
            >
              <Icon name="minus" />
            </button>
            <button
              type="button"
              tabIndex={-1}
              className={styles.button}
              aria-label={words.increase}
              aria-controls={inputId}
              disabled={disabled || (max !== undefined && current !== null && current >= max)}
              onClick={() => move(step)}
            >
              <Icon name="plus" />
            </button>
          </>
        )}
      </span>
      {name && <input type="hidden" name={name} value={current === null ? "" : String(current)} />}
      {hint && (
        <span id={hintId} className={styles.hint}>
          {hint}
        </span>
      )}
      {error && (
        <span id={errorId} className={styles.error} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
