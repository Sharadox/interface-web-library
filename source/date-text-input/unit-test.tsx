// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { DateTextInput } from "@sharadox/interface-web-library/date-text-input";

afterEach(cleanup);

function Shown({
  start = "",
  min,
  max,
  refuse = false,
}: {
  start?: string;
  min?: string;
  max?: string;
  refuse?: boolean;
}) {
  const [value, setValue] = useState(start);
  return (
    <>
      <DateTextInput
        aria-label="Date"
        value={value}
        onChange={(next) => !refuse && setValue(next)}
        locale="pt"
        min={min}
        max={max}
      />
      <output>{value}</output>
      <button onClick={() => setValue("2027-03-04")}>Set</button>
    </>
  );
}
const input = () => screen.getByLabelText("Date") as HTMLInputElement;
const value = () => screen.getByRole("status").textContent;

test("shows the date as the language writes it, and reads what is typed", () => {
  render(<Shown start="2026-12-21" />);
  expect(input().value).toBe("21/12/2026");
  fireEvent.change(input(), { target: { value: "2/1/2027" } });
  expect(value()).toBe("2027-01-02");
  expect(input().value).toBe("2/1/2027");
  fireEvent.blur(input());
  expect(input().value).toBe("02/01/2027");
  fireEvent.change(input(), { target: { value: "2/1/20" } });
  expect(value()).toBe("");
  expect(input().getAttribute("aria-invalid")).toBe("true");
  fireEvent.blur(input());
  expect(input().value).toBe("2/1/20");
  fireEvent.change(input(), { target: { value: "" } });
  expect(input().getAttribute("aria-invalid")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Set" }));
  expect(input().value).toBe("04/03/2027");
});

test("a day outside the earliest and latest is no value", () => {
  render(<Shown min="2026-12-01" max="2026-12-31" />);
  fireEvent.change(input(), { target: { value: "30/11/2026" } });
  expect(value()).toBe("");
  fireEvent.change(input(), { target: { value: "01/01/2027" } });
  expect(value()).toBe("");
  fireEvent.change(input(), { target: { value: "01/12/2026" } });
  expect(value()).toBe("2026-12-01");
});

test("when the parent keeps its value, the field shows it again", () => {
  const change = vi.fn();
  render(<DateTextInput aria-label="Date" value="2026-12-21" onChange={change} locale="pt" />);
  fireEvent.change(input(), { target: { value: "22/12/2026" } });
  expect(change).toHaveBeenCalledWith("2026-12-22");
  expect(input().value).toBe("21/12/2026");
});
