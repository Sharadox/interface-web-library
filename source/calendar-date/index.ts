import type { DateParts, ZonedParts } from "@sharadox/interface-web-library/calendar-date/type";

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const DAY = 86_400_000;

/** Midnight UTC of an ISO date (it is known to be one), the base of all the arithmetic here. */
const utc = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
/** The ISO date of a UTC instant. */
const fromUtc = (time: number) => new Date(time).toISOString().slice(0, 10);

/**
 * An ISO date's parts (`yyyy-mm-dd`), or null when it isn't a real day.
 *
 * @example
 * parseIsoDate("2026-02-28"); // { year: 2026, month: 2, day: 28 }
 */
export function parseIsoDate(text: string): DateParts | null {
  const match = ISO_DATE.exec(text);
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number) as [number, number, number];
  const parts = { year, month, day };
  return month >= 1 && month <= 12 && fromUtc(utc(text)) === text ? parts : null;
}

/**
 * A day's ISO date, `yyyy-mm-dd`.
 *
 * @example
 * formatIsoDate({ year: 2026, month: 3, day: 4 }); // "2026-03-04"
 */
export function formatIsoDate({ year, month, day }: DateParts): string {
  const pad = (value: number, length: number) => String(value).padStart(length, "0");
  return `${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}`;
}

/**
 * The day `days` after (or before) an ISO date.
 *
 * @example
 * addDays("2026-12-31", 1); // "2027-01-01"
 */
export function addDays(iso: string, days: number): string {
  return fromUtc(utc(iso) + days * DAY);
}

/**
 * The same day `months` later (or earlier), kept within the new month (31 January + 1 month: 28 February).
 *
 * @example
 * addMonths("2026-01-31", 1); // "2026-02-28"
 */
export function addMonths(iso: string, months: number): string {
  const { year, month, day } = parseIsoDate(iso)!;
  const index = year * 12 + month - 1 + months;
  const target = { year: Math.floor(index / 12), month: (index % 12) + 1 };
  const last = new Date(Date.UTC(target.year, target.month, 0)).getUTCDate();
  return formatIsoDate({ ...target, day: Math.min(day, last) });
}

/**
 * The day of the week of an ISO date: 0 for Sunday to 6 for Saturday.
 *
 * @example
 * weekdayOf("2026-12-21"); // 1 (Monday)
 */
export function weekdayOf(iso: string): number {
  return new Date(utc(iso)).getUTCDay();
}

/**
 * The first day of the week holding an ISO date, weeks starting on `weekStart` (0 Sunday, 1 Monday…).
 *
 * @example
 * startOfWeek("2026-12-27", 1); // "2026-12-21"
 */
export function startOfWeek(iso: string, weekStart: number): string {
  return addDays(iso, -((weekdayOf(iso) - weekStart + 7) % 7));
}

/**
 * The six weeks shown for the month of an ISO date, each seven ISO dates, from the week holding its first day.
 *
 * @example
 * monthWeeks("2026-12-15", 1)[0][0]; // "2026-11-30"
 */
export function monthWeeks(iso: string, weekStart: number): string[][] {
  const first = startOfWeek(`${iso.slice(0, 8)}01`, weekStart);
  return Array.from({ length: 6 }, (_, week) => Array.from({ length: 7 }, (_, day) => addDays(first, week * 7 + day)));
}

/**
 * An ISO date kept between an earliest and a latest day (either may be left out).
 *
 * @example
 * clampIsoDate("2026-01-01", "2026-02-01"); // "2026-02-01"
 */
export function clampIsoDate(iso: string, min?: string, max?: string): string {
  if (min && iso < min) return min;
  if (max && iso > max) return max;
  return iso;
}

/**
 * An instant's date, hour and minute as read in a time zone (the browser's when left out).
 *
 * @example
 * zonedParts(new Date("2026-12-31T23:30:00Z"), "Asia/Singapore"); // { year: 2027, month: 1, day: 1, hour: 7, minute: 30 }
 */
export function zonedParts(instant: Date, timeZone?: string): ZonedParts {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
  }).formatToParts(instant);
  const read = (type: string) => Number(parts.find((part) => part.type === type)!.value);
  return {
    year: read("year"),
    month: read("month"),
    day: read("day"),
    hour: read("hour") % 24,
    minute: read("minute"),
  };
}

/**
 * Today's ISO date in a time zone (the browser's when left out).
 *
 * @example
 * todayIsoDate("Europe/Lisbon"); // "2026-12-21"
 */
export function todayIsoDate(timeZone?: string): string {
  return formatIsoDate(zonedParts(new Date(), timeZone));
}
