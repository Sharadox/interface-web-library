// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { DateTimeField } from "@sharadox/interface-web-library/date-time-field";

afterEach(cleanup);

const WORDS = { chooseDate: "Choose a Date", previousMonth: "Previous Month", nextMonth: "Next Month" };
const hidden = () => document.querySelector<HTMLInputElement>('input[type="hidden"][name="visit"]')!;
const time = () => screen.getByRole("combobox", { name: "Time" });

test("a date and a time from the interface's own select; the form gets both once both are there", () => {
  const change = vi.fn();
  render(
    <DateTimeField
      label="Visit"
      timeLabel="Time"
      name="visit"
      locale="en-US"
      words={WORDS}
      minuteStep={30}
      onChange={change}
      hint="Lisbon time."
    />,
  );
  expect(screen.getByRole("group", { name: "Visit" })).toBeTruthy();
  expect(hidden().value).toBe("");
  fireEvent.change(screen.getByRole("textbox", { name: "Visit" }), { target: { value: "12/21/2026" } });
  expect(change).not.toHaveBeenCalled();
  expect(hidden().value).toBe("");
  fireEvent.click(time());
  const options = screen.getAllByRole("option");
  expect(options).toHaveLength(48);
  expect(options[19]!.textContent).toBe("09:30 AM");
  fireEvent.click(options[19]!);
  expect(change).toHaveBeenLastCalledWith("2026-12-21T09:30");
  expect(hidden().value).toBe("2026-12-21T09:30");
  fireEvent.change(screen.getByRole("textbox", { name: "Visit" }), { target: { value: "" } });
  expect(change).toHaveBeenLastCalledWith("");
  expect(screen.getByText("Lisbon time.")).toBeTruthy();
});

test("controlled: a time off the step is still offered; an error is shown; a new value replaces it", () => {
  const field = (value: string) => (
    <DateTimeField label="Visit" timeLabel="Time" name="visit" locale="pt" words={WORDS} value={value} />
  );
  const { rerender } = render(
    <DateTimeField
      label="Visit"
      timeLabel="Time"
      name="visit"
      locale="pt"
      words={WORDS}
      value="2026-12-21T09:10"
      error="Choose a working hour."
      disabled
    />,
  );
  expect(hidden().value).toBe("2026-12-21T09:10");
  expect(time().textContent).toBe("09:10");
  expect(screen.getByRole("alert").textContent).toBe("Choose a working hour.");
  rerender(field("2027-01-05T10:00"));
  expect(hidden().value).toBe("2027-01-05T10:00");
  expect(time().textContent).toBe("10:00");
  rerender(<DateTimeField label="Visit" timeLabel="Time" name="visit" locale="pt" words={WORDS} />);
  expect(hidden().value).toBe("");
});

test("uncontrolled from a default value", () => {
  render(
    <DateTimeField
      label="Visit"
      timeLabel="Time"
      name="visit"
      locale="pt"
      words={WORDS}
      defaultValue="2026-12-21T14:00"
    />,
  );
  expect(hidden().value).toBe("2026-12-21T14:00");
  fireEvent.click(time());
  fireEvent.click(screen.getByRole("option", { name: "14:15" }));
  expect(hidden().value).toBe("2026-12-21T14:15");
});
