// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { MonthGrid } from "@sharadox/interface-web-library/month-grid";
import type { MonthGridProperties } from "@sharadox/interface-web-library/month-grid/type";

afterEach(cleanup);

const WORDS = { previousMonth: "Previous Month", nextMonth: "Next Month" };

function Grid(properties: Partial<MonthGridProperties> & { start?: string }) {
  const [focused, setFocused] = useState(properties.start ?? "2026-12-15");
  return (
    <MonthGrid
      focused={focused}
      onFocusChange={setFocused}
      onChoose={() => {}}
      locale="en-US"
      words={WORDS}
      {...properties}
    />
  );
}
const cell = () => document.activeElement as HTMLElement;

test("six weeks of the focused month, weekdays from Monday, the month's name, today and the marks", () => {
  render(
    <Grid
      today="2026-12-21"
      autoFocus
      mark={(iso) =>
        iso === "2026-12-10" ? "start" : iso === "2026-12-12" ? "end" : iso === "2026-12-11" ? "inside" : undefined
      }
    />,
  );
  const grid = screen.getByRole("grid", { name: "December 2026" });
  expect(grid.querySelectorAll("tbody tr")).toHaveLength(6);
  expect([...grid.querySelectorAll("th")].map((header) => header.textContent)).toEqual([
    "Mo",
    "Tu",
    "We",
    "Th",
    "Fr",
    "Sa",
    "Su",
  ]);
  expect(cell().getAttribute("aria-label")).toBe("Tuesday, December 15, 2026");
  expect(cell().tabIndex).toBe(0);
  const today = screen.getByRole("button", { name: "Monday, December 21, 2026" });
  expect(today.getAttribute("aria-current")).toBe("date");
  expect(screen.getByRole("button", { name: /November 30/ }).dataset.outside).toBe("");
  expect(
    screen
      .getByRole("button", { name: /December 10/ })
      .closest("td")!
      .getAttribute("aria-selected"),
  ).toBe("true");
  expect(screen.getByRole("button", { name: /December 11/ }).dataset.mark).toBe("inside");
  expect(
    screen
      .getByRole("button", { name: /December 12/ })
      .closest("td")!
      .getAttribute("aria-selected"),
  ).toBe("true");
});

test("the keyboard moves by day, week, week's ends, month and year; Enter and Space choose", () => {
  const choose = vi.fn();
  render(<Grid autoFocus onChoose={choose} weekStart={0} />);
  const press = (key: string, shiftKey = false) => fireEvent.keyDown(cell(), { key, shiftKey });
  press("ArrowRight");
  expect(cell().getAttribute("aria-label")).toContain("December 16");
  press("ArrowLeft");
  press("ArrowDown");
  expect(cell().getAttribute("aria-label")).toContain("December 22");
  press("ArrowUp");
  press("Home");
  expect(cell().getAttribute("aria-label")).toContain("Sunday, December 13");
  press("End");
  expect(cell().getAttribute("aria-label")).toContain("Saturday, December 19");
  press("PageDown");
  expect(cell().getAttribute("aria-label")).toContain("January 19, 2027");
  press("PageUp");
  press("PageUp", true);
  expect(cell().getAttribute("aria-label")).toContain("December 19, 2025");
  press("PageDown", true);
  press("Enter");
  expect(choose).toHaveBeenLastCalledWith("2026-12-19");
  press(" ");
  expect(choose).toHaveBeenCalledTimes(2);
  press("x");
  expect(cell().getAttribute("aria-label")).toContain("December 19, 2026");
});

test("days before the earliest or after the latest can't be chosen, and moves stop at them", () => {
  const choose = vi.fn();
  render(<Grid autoFocus start="2026-12-02" min="2026-12-02" max="2026-12-20" onChoose={choose} />);
  fireEvent.keyDown(cell(), { key: "ArrowLeft" });
  expect(cell().getAttribute("aria-label")).toContain("December 2,");
  fireEvent.keyDown(cell(), { key: "PageDown" });
  expect(cell().getAttribute("aria-label")).toContain("December 20");
  const early = screen.getByRole("button", { name: /December 1,/ });
  expect(early.getAttribute("aria-disabled")).toBe("true");
  fireEvent.click(early);
  expect(choose).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: /December 3,/ }));
  expect(choose).toHaveBeenCalledWith("2026-12-03");
});

test("the month buttons change month, keep their own focus, and the pointer says which day it is over", () => {
  const hover = vi.fn();
  render(<Grid onHover={hover} />);
  fireEvent.click(screen.getByRole("button", { name: "Next Month" }));
  expect(screen.getByRole("grid", { name: "January 2027" })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Previous Month" }));
  fireEvent.click(screen.getByRole("button", { name: "Previous Month" }));
  expect(screen.getByRole("grid", { name: "November 2026" })).toBeTruthy();
  const day = screen.getByRole("button", { name: /November 4,/ });
  fireEvent.pointerEnter(day);
  expect(hover).toHaveBeenLastCalledWith("2026-11-04");
  fireEvent.pointerLeave(screen.getByRole("grid"));
  expect(hover).toHaveBeenLastCalledWith(null);
});

test("a language whose month names start small gets a capital", () => {
  render(<Grid locale="pt" />);
  expect(screen.getByRole("grid", { name: "Dezembro de 2026" })).toBeTruthy();
});
