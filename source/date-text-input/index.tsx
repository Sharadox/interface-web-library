"use client";
import { useState } from "react";
import { clampIsoDate } from "@sharadox/interface-web-library/calendar-date";
import { formatDateText, parseDateText } from "@sharadox/interface-web-library/date-text";
import type { DateTextInputProperties } from "@sharadox/interface-web-library/date-text-input/type";

/**
 * A text input for a date, written as the reader's language writes it (`02/01/2026` in Portuguese): what is typed
 * becomes the value as soon as it is a day between `min` and `max` (else no value, the input marked invalid), and is
 * written out in full on leaving it. A value set from outside (a day picked) shows at once.
 *
 * @example
 * <DateTextInput aria-label="Start" value={start} onChange={setStart} locale="pt" />
 */
export function DateTextInput({ value, onChange, locale, min, max, onBlur, ...input }: DateTextInputProperties) {
  const write = (iso: string) => (iso ? formatDateText(iso, locale) : "");
  const [text, setText] = useState(() => write(value));
  // The value the text stands for: when the parent's differs, the parent set it (or kept its own), so show it.
  const [shown, setShown] = useState(value);
  if (value !== shown) {
    setShown(value);
    setText(write(value));
  }
  return (
    <input
      {...input}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      value={text}
      aria-invalid={input["aria-invalid"] || (text.trim() !== "" && !value) || undefined}
      onChange={(event) => {
        setText(event.target.value);
        const typed = parseDateText(event.target.value, locale);
        const next = typed && clampIsoDate(typed, min, max) === typed ? typed : "";
        if (next === value) return;
        setShown(next);
        onChange(next);
      }}
      onBlur={(event) => {
        if (value) setText(write(value));
        onBlur?.(event);
      }}
    />
  );
}
