"use client";
import { useEffect, useId, useRef, type KeyboardEvent } from "react";
import { Icon } from "@sharadox/icon-web-library/icon";
import {
  addDays,
  addMonths,
  clampIsoDate,
  monthWeeks,
  startOfWeek,
} from "@sharadox/interface-web-library/calendar-date";
import styles from "./index.module.scss";
import type { MonthGridProperties } from "@sharadox/interface-web-library/month-grid/type";

/** A date's words in a language, read in UTC so the day never moves. */
const say = (iso: string, locale: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
const capital = (text: string) => text.charAt(0).toLocaleUpperCase() + text.slice(1);

/**
 * A month of days to choose from, the date picker's grid of the ARIA practices: the month's name between previous
 * and next month buttons, then six weeks. The keyboard moves by day (arrows left and right), week (up and down), to
 * the week's ends (Home, End), by month (Page Up, Page Down) and year (with Shift), never past the earliest or latest
 * day; Enter or Space choose. Names come from `Intl` in the reader's language.
 *
 * @example
 * <MonthGrid focused={day} onFocusChange={setDay} onChoose={choose} locale="pt" words={words} />
 */
export function MonthGrid({
  focused,
  onFocusChange,
  onChoose,
  onHover,
  mark,
  locale,
  weekStart = 1,
  min,
  max,
  today,
  autoFocus,
  words,
}: MonthGridProperties) {
  const titleId = useId();
  const grid = useRef<HTMLTableElement>(null);
  // The keyboard's day takes the focus as it shows, and after each keyboard move, never after a month button.
  const focusDay = useRef(Boolean(autoFocus));
  useEffect(() => {
    if (!focusDay.current) return;
    grid.current!.querySelector<HTMLButtonElement>("[tabindex='0']")!.focus();
  }, [focused]);

  const allowed = (iso: string) => clampIsoDate(iso, min, max) === iso;
  const move = (iso: string) => {
    focusDay.current = true;
    onFocusChange(clampIsoDate(iso, min, max));
  };
  const choose = (iso: string) => {
    if (allowed(iso)) onChoose(iso);
  };
  const keyDown = (event: KeyboardEvent<HTMLTableElement>) => {
    const week = startOfWeek(focused, weekStart);
    const years = event.shiftKey ? 12 : 1;
    const moves: Record<string, () => string> = {
      ArrowLeft: () => addDays(focused, -1),
      ArrowRight: () => addDays(focused, 1),
      ArrowUp: () => addDays(focused, -7),
      ArrowDown: () => addDays(focused, 7),
      Home: () => week,
      End: () => addDays(week, 6),
      PageUp: () => addMonths(focused, -years),
      PageDown: () => addMonths(focused, years),
    };
    if (event.key in moves) {
      event.preventDefault();
      move(moves[event.key]!());
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      choose(focused);
    }
  };
  const month = (months: number) => {
    focusDay.current = false;
    onFocusChange(addMonths(focused, months));
  };

  const weeks = monthWeeks(focused, weekStart);
  const title = capital(say(focused, locale, { month: "long", year: "numeric" }));
  return (
    <div className={styles.month}>
      <div className={styles.header}>
        <button type="button" className={styles.step} aria-label={words.previousMonth} onClick={() => month(-1)}>
          <Icon name="chevron-left" />
        </button>
        <span id={titleId} className={styles.title} aria-live="polite">
          {title}
        </span>
        <button type="button" className={styles.step} aria-label={words.nextMonth} onClick={() => month(1)}>
          <Icon name="chevron-right" />
        </button>
      </div>
      <table
        ref={grid}
        role="grid"
        aria-labelledby={titleId}
        className={styles.grid}
        onKeyDown={keyDown}
        onPointerLeave={() => onHover?.(null)}
      >
        <thead>
          <tr>
            {weeks[0]!.map((iso) => (
              <th key={iso} scope="col" abbr={say(iso, locale, { weekday: "long" })} className={styles.weekday}>
                {say(iso, locale, { weekday: "short" }).slice(0, 2)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((days) => (
            <tr key={days[0]}>
              {days.map((iso) => {
                const dayMark = mark?.(iso);
                return (
                  <td key={iso} role="gridcell" aria-selected={dayMark !== undefined && dayMark !== "inside"}>
                    <button
                      type="button"
                      tabIndex={iso === focused ? 0 : -1}
                      className={styles.day}
                      aria-label={say(iso, locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
                      aria-current={iso === today ? "date" : undefined}
                      aria-disabled={allowed(iso) ? undefined : true}
                      data-outside={iso.slice(0, 7) === focused.slice(0, 7) ? undefined : ""}
                      data-mark={dayMark}
                      onClick={() => choose(iso)}
                      onPointerEnter={() => onHover?.(iso)}
                    >
                      {Number(iso.slice(8))}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
