// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { DateField } from "@sharadox/interface-web-library/date-field";

afterEach(cleanup);

const WORDS = { chooseDate: "Choose a Date", previousMonth: "Previous Month", nextMonth: "Next Month" };
const input = () => screen.getByLabelText("Delivery") as HTMLInputElement;
const hidden = () => document.querySelector<HTMLInputElement>('input[type="hidden"][name="delivery"]')!;
const open = () => screen.getByRole("button", { name: "Choose a Date" });

test("typed or picked from its own month grid: the value goes in the form as an ISO date", () => {
  const change = vi.fn();
  render(
    <DateField
      label="Delivery"
      name="delivery"
      locale="pt"
      words={WORDS}
      today="2026-12-21"
      onChange={change}
      hint="Weekdays only."
    />,
  );
  expect(input().value).toBe("");
  expect(input().getAttribute("aria-describedby")).toBe(`${input().id}-hint`);
  expect(hidden().value).toBe("");
  expect(open().getAttribute("aria-expanded")).toBe("false");
  fireEvent.click(open());
  expect(open().getAttribute("aria-expanded")).toBe("true");
  expect(screen.getByRole("dialog", { name: "Choose a Date" })).toBeTruthy();
  // The keyboard starts on today.
  expect(document.activeElement!.getAttribute("aria-label")).toContain("21 de dezembro");
  fireEvent.keyDown(document.activeElement!, { key: "ArrowRight" });
  fireEvent.keyDown(document.activeElement!, { key: "Enter" });
  expect(change).toHaveBeenLastCalledWith("2026-12-22");
  expect(hidden().value).toBe("2026-12-22");
  expect(input().value).toBe("22/12/2026");
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(document.activeElement).toBe(open());
  fireEvent.change(input(), { target: { value: "1/1/2027" } });
  expect(hidden().value).toBe("2027-01-01");
  // Opening again starts on the value; the button closes it too.
  fireEvent.click(open());
  expect(document.activeElement!.getAttribute("aria-label")).toContain("1 de janeiro de 2027");
  fireEvent.click(open());
  expect(screen.queryByRole("dialog")).toBeNull();
});

test("Escape closes the popup and gives the focus back; a press outside closes it", () => {
  render(<DateField label="Delivery" locale="en-US" words={WORDS} defaultValue="2026-12-10" min="2026-12-15" />);
  fireEvent.click(open());
  // A value before the earliest day: the keyboard starts on the earliest.
  expect(document.activeElement!.getAttribute("aria-label")).toContain("December 15");
  fireEvent.keyDown(document.activeElement!, { key: "Escape" });
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(document.activeElement).toBe(open());
  fireEvent.click(open());
  act(() => void fireEvent.pointerDown(document.body));
  expect(screen.queryByRole("dialog")).toBeNull();
});

test("controlled, with an error, disabled", () => {
  const { rerender } = render(
    <DateField
      label="Delivery"
      name="delivery"
      locale="pt"
      words={WORDS}
      value="2026-12-01"
      error="Too soon."
      className="mine"
    />,
  );
  expect(input().value).toBe("01/12/2026");
  expect(input().getAttribute("aria-describedby")).toBe(`${input().id}-error`);
  expect(screen.getByRole("alert").textContent).toBe("Too soon.");
  expect(input().getAttribute("aria-invalid")).toBe("true");
  expect(input().closest(".mine")).toBeTruthy();
  fireEvent.change(input(), { target: { value: "2/12/2026" } });
  expect(hidden().value).toBe("2026-12-01");
  rerender(<DateField label="Delivery" name="delivery" locale="pt" words={WORDS} value="2026-12-05" disabled />);
  expect(input().value).toBe("05/12/2026");
  expect(input().disabled).toBe(true);
  expect((open() as HTMLButtonElement).disabled).toBe(true);
});

test("without today given, the keyboard starts on the real today", () => {
  render(<DateField label="Delivery" locale="en-US" words={WORDS} />);
  fireEvent.click(open());
  expect(document.activeElement!.getAttribute("tabindex")).toBe("0");
});
