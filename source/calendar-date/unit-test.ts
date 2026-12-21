import { expect, test } from "vitest";
import {
  addDays,
  addMonths,
  clampIsoDate,
  formatIsoDate,
  monthWeeks,
  parseIsoDate,
  startOfWeek,
  todayIsoDate,
  weekdayOf,
  zonedParts,
} from "@sharadox/interface-web-library/calendar-date";
import { addDays as timeAddDays } from "@sharadox/time-web-library/day-add";
import { zonedParts as timeZonedParts } from "@sharadox/time-web-library/zoned-time";

test("ISO dates are read only when real, and written back with their zeros", () => {
  expect(parseIsoDate("2026-02-28")).toEqual({ year: 2026, month: 2, day: 28 });
  for (const wrong of ["2026-02-30", "2026-13-01", "2026-00-10", "26-01-01", "2026-1-1", ""])
    expect(parseIsoDate(wrong)).toBeNull();
  expect(formatIsoDate({ year: 26, month: 3, day: 4 })).toBe("0026-03-04");
});

test("days and months are added across years, a month's day kept within the new month", () => {
  expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  expect(addMonths("2026-01-31", 1)).toBe("2026-02-28");
  expect(addMonths("2026-01-15", -1)).toBe("2025-12-15");
  expect(addMonths("2026-11-30", 14)).toBe("2028-01-30");
});

test("weekdays, the start of a week and a month's six weeks", () => {
  expect(weekdayOf("2026-12-21")).toBe(1);
  expect(startOfWeek("2026-12-27", 1)).toBe("2026-12-21");
  expect(startOfWeek("2026-12-27", 0)).toBe("2026-12-27");
  const weeks = monthWeeks("2026-12-15", 1);
  expect(weeks).toHaveLength(6);
  expect(weeks[0]![0]).toBe("2026-11-30");
  expect(weeks[5]![6]).toBe("2027-01-10");
  expect(monthWeeks("2026-02-10", 0)[0]![0]).toBe("2026-02-01");
});

test("a date kept within its earliest and latest", () => {
  expect(clampIsoDate("2026-01-01", "2026-02-01")).toBe("2026-02-01");
  expect(clampIsoDate("2026-05-01", undefined, "2026-03-01")).toBe("2026-03-01");
  expect(clampIsoDate("2026-02-10", "2026-02-01", "2026-03-01")).toBe("2026-02-10");
});

test("an instant's date and time in a time zone, and today there", () => {
  const instant = new Date("2026-12-31T23:30:00Z");
  expect(zonedParts(instant, "Europe/Lisbon")).toEqual({ year: 2026, month: 12, day: 31, hour: 23, minute: 30 });
  expect(zonedParts(instant, "Asia/Singapore")).toEqual({ year: 2027, month: 1, day: 1, hour: 7, minute: 30 });
  expect(zonedParts(new Date("2026-06-01T00:05:00Z"), "UTC").hour).toBe(0);
  expect(todayIsoDate("UTC")).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  expect(todayIsoDate()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
});

test("reads time zones and moves days with time-web-library, never a copy of its own", () => {
  expect(addDays).toBe(timeAddDays);
  const instant = new Date("2027-03-28T00:59:00Z");
  const { date, minutes } = timeZonedParts(instant, "Europe/Lisbon");
  const parts = zonedParts(instant, "Europe/Lisbon");
  expect(formatIsoDate(parts)).toBe(date);
  expect(parts.hour * 60 + parts.minute).toBe(minutes);
  const browser = Intl.DateTimeFormat().resolvedOptions().timeZone;
  expect(zonedParts(instant)).toEqual(zonedParts(instant, browser));
});
