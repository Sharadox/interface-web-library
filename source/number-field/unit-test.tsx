// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { NumberField } from "@sharadox/interface-web-library/number-field";

afterEach(cleanup);

const WORDS = { decrease: "Decrease", increase: "Increase" };
const box = () => screen.getByRole("spinbutton", { name: "Quantity" });
const hidden = () => document.querySelector<HTMLInputElement>('input[type="hidden"][name="quantity"]')!;

test("a labelled spin button: typed in the reader's way, kept and sent as a plain number", () => {
  const change = vi.fn();
  render(
    <NumberField
      label="Quantity"
      name="quantity"
      locale="pt"
      words={WORDS}
      defaultValue={1.5}
      step={0.5}
      onChange={change}
      hint="Meters of fabric."
      suffix="m"
    />,
  );
  expect(box().getAttribute("inputmode")).toBe("decimal");
  expect((box() as HTMLInputElement).value).toBe("1,5");
  expect(hidden().value).toBe("1.5");
  expect(box().getAttribute("aria-valuenow")).toBe("1.5");
  expect(screen.getByText("Meters of fabric.").id).toBe(box().getAttribute("aria-describedby"));
  expect(screen.getByText("m")).toBeTruthy();
  fireEvent.change(box(), { target: { value: "1.234,75" } });
  expect((box() as HTMLInputElement).value).toBe("1.234,75");
  fireEvent.blur(box());
  // Shown without grouping, rounded to the step's decimals; the step never forces the value onto its grid.
  expect((box() as HTMLInputElement).value).toBe("1234,8");
  expect(hidden().value).toBe("1234.8");
  expect(change).toHaveBeenLastCalledWith(1234.8);
  fireEvent.change(box(), { target: { value: "" } });
  fireEvent.blur(box());
  expect(hidden().value).toBe("");
  expect(change).toHaveBeenLastCalledWith(null);
  expect(box().getAttribute("aria-valuenow")).toBeNull();
  fireEvent.change(box(), { target: { value: "abc" } });
  fireEvent.blur(box());
  expect((box() as HTMLInputElement).value).toBe("");
});

test("the keyboard and the buttons step it, within its limits", () => {
  render(<NumberField label="Quantity" name="quantity" words={WORDS} defaultValue={2} min={0} max={20} />);
  const less = screen.getByRole("button", { name: "Decrease" });
  const more = screen.getByRole("button", { name: "Increase" });
  expect(less.tabIndex).toBe(-1);
  fireEvent.keyDown(box(), { key: "ArrowUp" });
  expect(hidden().value).toBe("3");
  fireEvent.keyDown(box(), { key: "ArrowDown" });
  fireEvent.keyDown(box(), { key: "ArrowDown" });
  expect(hidden().value).toBe("1");
  fireEvent.keyDown(box(), { key: "PageUp" });
  expect(hidden().value).toBe("11");
  fireEvent.keyDown(box(), { key: "PageDown" });
  expect(hidden().value).toBe("1");
  fireEvent.keyDown(box(), { key: "End" });
  expect(hidden().value).toBe("20");
  expect((more as HTMLButtonElement).disabled).toBe(true);
  fireEvent.keyDown(box(), { key: "ArrowUp" });
  expect(hidden().value).toBe("20");
  fireEvent.keyDown(box(), { key: "Home" });
  expect(hidden().value).toBe("0");
  expect((less as HTMLButtonElement).disabled).toBe(true);
  fireEvent.click(more);
  expect(hidden().value).toBe("1");
  fireEvent.click(less);
  expect(hidden().value).toBe("0");
  fireEvent.keyDown(box(), { key: "a" });
  expect(hidden().value).toBe("0");
  // A step while typing starts from what is typed.
  fireEvent.change(box(), { target: { value: "7" } });
  fireEvent.keyDown(box(), { key: "ArrowUp" });
  expect(hidden().value).toBe("8");
  fireEvent.keyDown(box(), { key: "Home" });
  // Typed beyond a limit: brought back to it.
  fireEvent.change(box(), { target: { value: "99" } });
  fireEvent.blur(box());
  expect(hidden().value).toBe("20");
  fireEvent.change(box(), { target: { value: "-4" } });
  fireEvent.blur(box());
  expect(hidden().value).toBe("0");
  expect(box().getAttribute("aria-valuemin")).toBe("0");
  expect(box().getAttribute("aria-valuemax")).toBe("20");
});

test("empty, a step starts from the minimum or zero; Home and End do nothing without limits", () => {
  render(<NumberField label="Quantity" name="quantity" words={WORDS} />);
  fireEvent.keyDown(box(), { key: "Home" });
  fireEvent.keyDown(box(), { key: "End" });
  expect(hidden().value).toBe("");
  fireEvent.keyDown(box(), { key: "ArrowUp" });
  expect(hidden().value).toBe("1");
  cleanup();
  render(<NumberField label="Quantity" name="quantity" words={WORDS} min={5} />);
  fireEvent.keyDown(box(), { key: "ArrowDown" });
  expect(hidden().value).toBe("5");
});

test("kept by its parent: shows the parent's value, and follows it", () => {
  function Parent() {
    const [value, setValue] = useState<number | null>(10);
    return (
      <>
        <NumberField label="Quantity" words={WORDS} value={value} onChange={setValue} stepper={false} />
        <button onClick={() => setValue(42)}>Set</button>
        <p>{String(value)}</p>
      </>
    );
  }
  render(<Parent />);
  expect(screen.queryByRole("button", { name: "Increase" })).toBeNull();
  fireEvent.keyDown(box(), { key: "ArrowUp" });
  expect(screen.getByText("11")).toBeTruthy();
  expect((box() as HTMLInputElement).value).toBe("11");
  fireEvent.click(screen.getByRole("button", { name: "Set" }));
  expect((box() as HTMLInputElement).value).toBe("42");
});

test("an error marks it invalid and is read with it; disabled, nothing moves it", () => {
  render(
    <NumberField
      label="Quantity"
      name="quantity"
      words={WORDS}
      defaultValue={3}
      error="Too many."
      prefix="×"
      disabled
    />,
  );
  expect(box().getAttribute("aria-invalid")).toBe("true");
  expect(screen.getByRole("alert").textContent).toBe("Too many.");
  expect(box().getAttribute("aria-describedby")).toBe(screen.getByRole("alert").id);
  expect(screen.getByText("×")).toBeTruthy();
  fireEvent.keyDown(box(), { key: "ArrowUp" });
  expect(hidden().value).toBe("3");
  expect((screen.getByRole("button", { name: "Increase" }) as HTMLButtonElement).disabled).toBe(true);
});

test("decimals as asked, in English by default", () => {
  render(<NumberField label="Quantity" name="quantity" words={WORDS} defaultValue={1234.5} decimals={2} />);
  expect((box() as HTMLInputElement).value).toBe("1234.50");
  fireEvent.change(box(), { target: { value: "7,5" } });
  fireEvent.blur(box());
  // In English a comma groups thousands: 7,5 is 75.
  expect(hidden().value).toBe("75");
});

test("a value filled or pasted in reaches the parent and the form at once, before the field is left", () => {
  const change = vi.fn();
  render(
    <NumberField
      label="Quantity"
      name="quantity"
      locale="pt"
      words={WORDS}
      min={0.001}
      decimals={3}
      onChange={change}
    />,
  );
  // Filled in one go (a paste, autofill, a test's fill): no keystroke, no blur.
  fireEvent.input(box(), { target: { value: "8" } });
  expect(change).toHaveBeenLastCalledWith(8);
  expect(hidden().value).toBe("8");
  fireEvent.input(box(), { target: { value: "2,5" } });
  expect(change).toHaveBeenLastCalledWith(2.5);
  // What can't be read yet keeps the last number, and the text stays as typed.
  change.mockClear();
  fireEvent.input(box(), { target: { value: "2,5x" } });
  expect(change).not.toHaveBeenCalled();
  expect((box() as HTMLInputElement).value).toBe("2,5x");
  expect(hidden().value).toBe("2.5");
  fireEvent.input(box(), { target: { value: "" } });
  expect(change).toHaveBeenLastCalledWith(null);
});
