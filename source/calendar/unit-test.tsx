// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { Calendar } from "@sharadox/interface-web-library/calendar";
import type { CalendarEvent, CalendarView } from "@sharadox/interface-web-library/calendar/type";

afterEach(cleanup);

const WORDS = {
  views: "View",
  day: "Day",
  week: "Week",
  month: "Month",
  today: "Today",
  previous: "Previous",
  next: "Next",
  more: (count: number) => `${count} More`,
};
const EVENTS: CalendarEvent[] = [
  { id: "a", title: "Measure Sofa", start: "2026-12-21T09:00:00Z", end: "2026-12-21T10:30:00Z", tone: "accent" },
  { id: "b", title: "Deliver Curtains", start: "2026-12-21T10:00:00Z", end: "2026-12-21T11:00:00Z", href: "/job/7" },
  { id: "c", title: "Install Blinds", start: new Date("2026-12-21T12:00:00Z"), end: new Date("2026-12-21T13:00:00Z") },
  { id: "d", title: "Night Collection", start: "2026-12-22T23:00:00Z", end: "2026-12-23T01:00:00Z", tone: "warning" },
  { id: "e", title: "Quick Call", start: "2026-12-24T15:00:00Z", end: "2026-12-24T15:00:00Z" },
];
const base = { events: EVENTS, locale: "en-GB", timeZone: "UTC", words: WORDS, today: "2026-12-21" };

test("the week: seven days from Monday, today marked, events placed by time, overlaps side by side", () => {
  const select = vi.fn();
  render(<Calendar {...base} defaultDate="2026-12-23" onSelect={select} />);
  expect(screen.getByRole("heading").textContent).toMatch(/^21\s–\s27 December 2026$/);
  expect(screen.getByRole("button", { name: "Week" }).getAttribute("aria-pressed")).toBe("true");
  const grid = screen.getByTestId("time-grid");
  const columns = within(grid).getAllByRole("group");
  expect(columns).toHaveLength(7);
  expect(columns[0]!.getAttribute("aria-label")).toBe("Monday, 21 December 2026");
  expect(columns[0]!.getAttribute("aria-current")).toBe("date");
  const measure = within(columns[0]!).getByRole("button", { name: /Measure Sofa/ });
  expect(measure.textContent).toContain("09:00–10:30");
  expect(measure.style.top).toBe(`${(9 / 24) * 100}%`);
  expect(measure.style.height).toBe(`${(1.5 / 24) * 100}%`);
  expect(measure.style.left).toBe("0%");
  expect(measure.style.width).toBe("50%");
  expect(measure.dataset.tone).toBe("accent");
  const deliver = within(columns[0]!).getByRole("link", { name: /Deliver Curtains/ });
  expect(deliver.getAttribute("href")).toBe("/job/7");
  expect(deliver.style.left).toBe("50%");
  const install = within(columns[0]!).getByRole("button", { name: /Install Blinds/ });
  expect(install.style.width).toBe("100%");
  // An event over midnight shows on both days; one with no length still shows.
  expect(within(columns[1]!).getByRole("button", { name: /Night Collection/ }).style.height).toBe(`${(1 / 24) * 100}%`);
  expect(within(columns[2]!).getByRole("button", { name: /Night Collection/ }).style.top).toBe("0%");
  expect(within(columns[3]!).getByRole("button", { name: /Quick Call/ }).style.height).not.toBe("0%");
  fireEvent.click(measure);
  expect(select).toHaveBeenCalledWith(EVENTS[0]);
  // Narrow screens read the same week as a list of days.
  const list = screen.getByTestId("day-list");
  expect(within(list).getAllByRole("listitem", { name: /December/ })).toHaveLength(7);
  expect(within(list).getAllByRole("button", { name: /Night Collection/ })).toHaveLength(2);
});

test("previous, next and today move by the view's step; the views switch", () => {
  const dateChange = vi.fn();
  const viewChange = vi.fn();
  render(
    <Calendar {...base} defaultDate="2026-12-21" onDateChange={dateChange} onViewChange={viewChange} weekStart={0} />,
  );
  expect(screen.getByRole("heading").textContent).toMatch(/^20\s–\s26 December 2026$/);
  fireEvent.click(screen.getByRole("button", { name: "Next" }));
  expect(dateChange).toHaveBeenLastCalledWith("2026-12-28");
  fireEvent.click(screen.getByRole("button", { name: "Day" }));
  expect(viewChange).toHaveBeenLastCalledWith("day");
  expect(screen.getByRole("heading").textContent).toBe("Monday, 28 December 2026");
  expect(within(screen.getByTestId("time-grid")).getAllByRole("group")).toHaveLength(1);
  fireEvent.click(screen.getByRole("button", { name: "Previous" }));
  expect(dateChange).toHaveBeenLastCalledWith("2026-12-27");
  fireEvent.click(screen.getByRole("button", { name: "Today" }));
  expect(dateChange).toHaveBeenLastCalledWith("2026-12-21");
  fireEvent.click(screen.getByRole("button", { name: "Month" }));
  expect(screen.getByRole("heading").textContent).toBe("December 2026");
  fireEvent.click(screen.getByRole("button", { name: "Next" }));
  expect(screen.getByRole("heading").textContent).toBe("January 2027");
  fireEvent.click(screen.getByRole("button", { name: "Previous" }));
  fireEvent.click(screen.getByRole("button", { name: "Week" }));
  fireEvent.click(screen.getByRole("button", { name: "Previous" }));
  expect(dateChange).toHaveBeenLastCalledWith("2026-12-14");
});

test("the month lists each day's events, the rest behind a More button that opens the day", () => {
  const many: CalendarEvent[] = Array.from({ length: 5 }, (_, index) => ({
    id: `m${index}`,
    title: `Visit ${index + 1}`,
    start: `2026-12-10T0${index + 1}:00:00Z`,
    end: `2026-12-10T0${index + 1}:30:00Z`,
  }));
  function Controlled() {
    const [view, setView] = useState<CalendarView>("month");
    const [date, setDate] = useState("2026-12-01");
    return (
      <Calendar
        {...base}
        events={[...EVENTS, ...many]}
        view={view}
        onViewChange={setView}
        date={date}
        onDateChange={setDate}
      />
    );
  }
  render(<Controlled />);
  const month = screen.getByTestId("month-grid");
  expect(
    within(month)
      .getAllByRole("columnheader")
      .map((header) => header.textContent),
  ).toEqual(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]);
  const cells = within(month).getAllByRole("gridcell");
  expect(cells).toHaveLength(42);
  const tenth = cells.find((cell) => cell.getAttribute("aria-label") === "Thursday, 10 December 2026")!;
  expect(within(tenth).getAllByRole("button", { name: /Visit/ })).toHaveLength(3);
  expect(cells.find((cell) => cell.getAttribute("aria-current") === "date")!.getAttribute("aria-label")).toContain(
    "21 December",
  );
  expect(cells[0]!.dataset.outside).toBe("");
  fireEvent.click(within(tenth).getByRole("button", { name: "2 More" }));
  expect(screen.getByRole("heading").textContent).toBe("Thursday, 10 December 2026");
  expect(within(screen.getByTestId("time-grid")).getAllByRole("button", { name: /Visit/ })).toHaveLength(5);
});

test("the day scrolls to the working hours, and today and the time zone default to the browser's", () => {
  render(<Calendar events={[]} locale="en-GB" words={WORDS} defaultView="day" scrollHour={8} className="mine" />);
  const scroll = screen.getByTestId("time-grid").parentElement!;
  expect(scroll.scrollTop).toBe(scroll.scrollHeight * (8 / 24));
  expect(screen.getByRole("region").className).toContain("mine");
  expect(within(screen.getByTestId("time-grid")).getByRole("group").getAttribute("aria-current")).toBe("date");
});

test("events starting together put the longer first, and a lane freed is taken again", () => {
  const day = (id: string, start: string, end: string): CalendarEvent => ({
    id,
    title: id,
    start: `2026-12-21T${start}:00Z`,
    end: `2026-12-21T${end}:00Z`,
  });
  render(
    <Calendar
      {...base}
      defaultView="day"
      events={[
        day("Short", "08:00", "08:30"),
        day("Long", "08:00", "09:00"),
        day("Z", "10:00", "12:00"),
        day("W", "10:15", "10:45"),
        day("V", "11:00", "11:30"),
      ]}
    />,
  );
  const grid = screen.getByTestId("time-grid");
  const event = (name: string) => within(grid).getByRole("button", { name: new RegExp(`^${name}`) });
  expect(event("Long").style.left).toBe("0%");
  expect(event("Short").style.left).toBe("50%");
  expect(event("W").style.left).toBe("50%");
  expect(event("V").style.left).toBe("50%");
  expect(event("V").style.width).toBe("50%");
});
