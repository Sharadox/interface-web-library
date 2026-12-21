import { expect, test } from "vitest";
import { dateTextPattern, formatDateText, parseDateText } from "@sharadox/interface-web-library/date-text";

test("each language's order and separator of day, month and year", () => {
  expect(dateTextPattern("en-US")).toEqual({ order: ["month", "day", "year"], separator: "/" });
  expect(dateTextPattern("pt")).toEqual({ order: ["day", "month", "year"], separator: "/" });
  expect(dateTextPattern("de").separator).toBe(".");
});

test("a date written as its language writes it, and read back from what is typed", () => {
  expect(formatDateText("2026-01-02", "en-US")).toBe("01/02/2026");
  expect(formatDateText("2026-01-02", "pt")).toBe("02/01/2026");
  expect(parseDateText("2/1/2026", "pt")).toBe("2026-01-02");
  expect(parseDateText("02.01.2026", "de")).toBe("2026-01-02");
  expect(parseDateText(" 2026-01-02 ", "pt")).toBe("2026-01-02");
  for (const wrong of ["", "31/02/2026", "1/2", "1/2/26", "a/b/c", "1/2/2026/4"])
    expect(parseDateText(wrong, "pt")).toBeNull();
});
