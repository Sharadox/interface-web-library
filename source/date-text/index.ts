import { formatIsoDate, parseIsoDate } from "@sharadox/interface-web-library/calendar-date";
import type { DateTextPattern } from "@sharadox/interface-web-library/date-text/type";

/** Numbers only, in UTC, so a day is never moved by the time zone. */
const numeric = (locale: string) =>
  new Intl.DateTimeFormat(locale, { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" });

/**
 * How a language writes a date in numbers: day, month and year in its order, and its separator.
 *
 * @example
 * dateTextPattern("pt"); // { order: ["day", "month", "year"], separator: "/" }
 */
export function dateTextPattern(locale: string): DateTextPattern {
  const parts = numeric(locale).formatToParts(new Date(Date.UTC(2026, 0, 2)));
  return {
    order: parts.filter(({ type }) => type !== "literal").map(({ type }) => type as DateTextPattern["order"][number]),
    separator: parts.find(({ type }) => type === "literal")!.value,
  };
}

/**
 * An ISO date written in numbers as a language writes it.
 *
 * @example
 * formatDateText("2026-01-02", "pt"); // "02/01/2026"
 */
export function formatDateText(iso: string, locale: string): string {
  return numeric(locale).format(new Date(`${iso}T00:00:00Z`));
}

/**
 * The ISO date of what was typed, in the language's order (any separator) or as an ISO date; null when it isn't a
 * real day with a four-digit year.
 *
 * @example
 * parseDateText("2/1/2026", "pt"); // "2026-01-02"
 */
export function parseDateText(text: string, locale: string): string | null {
  const trimmed = text.trim();
  if (parseIsoDate(trimmed)) return trimmed;
  const numbers = trimmed.split(/\D+/);
  if (numbers.length !== 3 || numbers.some((number) => !/^\d+$/.test(number))) return null;
  const { order } = dateTextPattern(locale);
  const value = (part: DateTextPattern["order"][number]) => numbers[order.indexOf(part)]!;
  if (value("year").length !== 4) return null;
  const iso = formatIsoDate({ year: Number(value("year")), month: Number(value("month")), day: Number(value("day")) });
  return parseIsoDate(iso) ? iso : null;
}
