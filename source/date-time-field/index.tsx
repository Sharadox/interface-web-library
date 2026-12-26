"use client";
import { useId, useState } from "react";
import { classNames } from "@sharadox/web-library/class-name";
import { DateField } from "@sharadox/interface-web-library/date-field";
import { Select } from "@sharadox/interface-web-library/select";
import styles from "./index.module.scss";
import type { DateTimeFieldProperties } from "@sharadox/interface-web-library/date-time-field/type";

/** `hh:mm` from minutes since midnight. */
const clock = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

/**
 * A date and a time side by side: the date field (typed or picked from the month grid) and the interface's own
 * select of times every `minuteStep` minutes, written as the reader's language writes them. The moment is local
 * (`yyyy-mm-ddThh:mm`), given (and sent with a `name`) once both are there.
 *
 * @example
 * <DateTimeField label="Visit" timeLabel="Time" name="visit" locale="pt" words={words} minuteStep={30} />
 */
export function DateTimeField({
  label,
  timeLabel,
  words,
  locale,
  value,
  defaultValue,
  onChange,
  name,
  minuteStep = 15,
  min,
  max,
  weekStart,
  today,
  placeholder,
  timePlaceholder,
  hint,
  error,
  disabled,
  className,
}: DateTimeFieldProperties) {
  const labelId = useId();
  const [parts, setParts] = useState(() => split(value ?? defaultValue ?? ""));
  const [kept, setKept] = useState(value);
  // A value from the parent replaces what was being typed or chosen.
  if (value !== kept) {
    setKept(value);
    setParts(split(value ?? ""));
  }
  const joined = parts.date && parts.time ? `${parts.date}T${parts.time}` : "";

  const change = (next: { date: string; time: string }) => {
    setParts(next);
    const moment = next.date && next.time ? `${next.date}T${next.time}` : "";
    if (moment !== joined) onChange?.(moment);
  };
  const say = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", timeZone: "UTC" });
  const times = Array.from({ length: Math.ceil(1440 / minuteStep) }, (_, index) => clock(index * minuteStep));
  if (parts.time && !times.includes(parts.time)) times.push(parts.time);
  const options = times
    .toSorted()
    .map((time) => ({ value: time, label: say.format(new Date(`1970-01-01T${time}:00Z`)) }));

  return (
    <div role="group" aria-labelledby={labelId} className={classNames(styles.field, className)}>
      <span id={labelId} hidden>
        {label}
      </span>
      <div className={styles.parts}>
        <DateField
          label={label}
          words={words}
          locale={locale}
          value={parts.date}
          onChange={(date) => change({ ...parts, date })}
          min={min}
          max={max}
          weekStart={weekStart}
          today={today}
          placeholder={placeholder}
          disabled={disabled}
          className={styles.date}
        />
        <Select
          label={timeLabel}
          options={options}
          value={parts.time}
          onChange={(time) => change({ ...parts, time })}
          placeholder={timePlaceholder}
          disabled={disabled}
          className={styles.time}
        />
      </div>
      {name && <input type="hidden" name={name} value={joined} />}
      {hint && !error && <span className={styles.hint}>{hint}</span>}
      {error && (
        <span className={styles.error} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

/** A local moment's date and time (either "" when missing). */
function split(moment: string) {
  const [date = "", time = ""] = moment.split("T");
  return { date, time: time.slice(0, 5) };
}
