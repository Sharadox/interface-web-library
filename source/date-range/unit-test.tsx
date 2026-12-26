// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { DateRange } from "@sharadox/interface-web-library/date-range";

afterEach(cleanup);

const WORDS = {
  chooseDates: "Choose Dates",
  start: "Start",
  end: "End",
  previousMonth: "Previous Month",
  nextMonth: "Next Month",
};
const hidden = (name: string) => document.querySelector<HTMLInputElement>(`input[type="hidden"][name="${name}"]`)!;
const open = () => screen.getByRole("button", { name: "Choose Dates" });
const day = (name: RegExp) => screen.getByRole("button", { name });

test("first a start then an end in one popup, the days between previewed under the pointer", () => {
  const change = vi.fn();
  render(
    <DateRange label="Absence" name="absence" locale="en-US" words={WORDS} today="2026-12-21" onChange={change} />,
  );
  expect(screen.getByRole("group", { name: "Absence" })).toBeTruthy();
  fireEvent.click(open());
  fireEvent.click(day(/December 10,/));
  expect(change).toHaveBeenLastCalledWith({ start: "2026-12-10", end: "" });
  expect(screen.getByRole("dialog")).toBeTruthy();
  fireEvent.pointerEnter(day(/December 8,/));
  expect(day(/December 8,/).dataset.mark).toBe("start");
  expect(day(/December 9,/).dataset.mark).toBe("inside");
  fireEvent.pointerEnter(day(/December 12,/));
  expect(day(/December 11,/).dataset.mark).toBe("inside");
  expect(day(/December 12,/).dataset.mark).toBe("end");
  fireEvent.pointerLeave(screen.getByRole("grid"));
  // Without the pointer, the keyboard's day previews.
  expect(day(/December 9,/).dataset.mark).toBeUndefined();
  fireEvent.click(day(/December 5,/));
  expect(change).toHaveBeenLastCalledWith({ start: "2026-12-05", end: "2026-12-10" });
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(hidden("absence-start").value).toBe("2026-12-05");
  expect(hidden("absence-end").value).toBe("2026-12-10");
  expect((screen.getByLabelText("Start") as HTMLInputElement).value).toBe("12/05/2026");
  expect(document.activeElement).toBe(open());
  // Chosen: both marked when it opens again, from the start.
  fireEvent.click(open());
  expect(document.activeElement!.getAttribute("aria-label")).toContain("December 5,");
  expect(day(/December 7,/).dataset.mark).toBe("inside");
  fireEvent.keyDown(document.activeElement!, { key: "Escape" });
  expect(screen.queryByRole("dialog")).toBeNull();
  fireEvent.change(screen.getByLabelText("End"), { target: { value: "12/31/2026" } });
  expect(hidden("absence-end").value).toBe("2026-12-31");
  fireEvent.change(screen.getByLabelText("Start"), { target: { value: "" } });
  expect(hidden("absence-start").value).toBe("");
  // Only an end, then only a start: nothing between is marked; the button closes the popup too.
  fireEvent.click(open());
  expect(document.querySelector("[data-mark=inside]")).toBeNull();
  fireEvent.click(open());
  fireEvent.change(screen.getByLabelText("End"), { target: { value: "" } });
  fireEvent.change(screen.getByLabelText("Start"), { target: { value: "12/01/2026" } });
  fireEvent.click(open());
  expect(day(/December 1,/).dataset.mark).toBe("start");
  expect(document.querySelector("[data-mark=inside]")).toBeNull();
  fireEvent.click(open());
  expect(screen.queryByRole("dialog")).toBeNull();
});

test("the keyboard picks both ends; its own names, a controlled value, an error, disabled", () => {
  const change = vi.fn();
  const { rerender } = render(
    <DateRange
      label="Absence"
      startName="from"
      endName="to"
      locale="en-US"
      words={WORDS}
      value={{ start: "", end: "" }}
      onChange={change}
      error="Choose both."
      hint="Inclusive."
      className="mine"
    />,
  );
  expect(screen.getByRole("alert").textContent).toBe("Choose both.");
  expect(screen.queryByText("Inclusive.")).toBeNull();
  expect(screen.getByRole("group").className).toContain("mine");
  fireEvent.click(open());
  fireEvent.keyDown(document.activeElement!, { key: "Enter" });
  const first = change.mock.calls[0]![0].start as string;
  fireEvent.keyDown(document.activeElement!, { key: "ArrowRight" });
  fireEvent.keyDown(document.activeElement!, { key: "Enter" });
  expect(change.mock.calls[1]![0].start).toBe(first);
  expect(hidden("from").value).toBe("");
  rerender(
    <DateRange
      label="Absence"
      startName="from"
      endName="to"
      locale="en-US"
      words={WORDS}
      value={{ start: "2026-01-01", end: "2026-01-02" }}
      disabled
    />,
  );
  expect(hidden("from").value).toBe("2026-01-01");
  expect(hidden("to").value).toBe("2026-01-02");
  expect((open() as HTMLButtonElement).disabled).toBe(true);
});

test("uncontrolled from a default value, with no names: no form fields", () => {
  render(
    <DateRange
      label="Absence"
      locale="en-US"
      words={WORDS}
      defaultValue={{ start: "2026-12-01", end: "2026-12-03" }}
      min="2026-11-01"
      hint="Inclusive."
    />,
  );
  expect(screen.getByText("Inclusive.")).toBeTruthy();
  expect((screen.getByLabelText("End") as HTMLInputElement).value).toBe("12/03/2026");
  expect(document.querySelector('input[type="hidden"]')).toBeNull();
  fireEvent.click(open());
  fireEvent.pointerDown(document.body);
  expect(screen.queryByRole("dialog")).toBeNull();
});
