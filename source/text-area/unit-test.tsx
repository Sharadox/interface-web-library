// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import { TextArea } from "@sharadox/interface-web-library/text-area";

afterEach(cleanup);

test("a labelled text area, with its tip and hint read with it", () => {
  render(
    <TextArea
      label="Statement"
      name="statement"
      defaultValue="Hello."
      rows={5}
      tip={{ label: "What's this?", text: "Why the decision was wrong." }}
      hint="Up to 2000 characters."
    />,
  );
  const area = screen.getByLabelText("Statement") as HTMLTextAreaElement;
  expect(area.tagName).toBe("TEXTAREA");
  expect(area.value).toBe("Hello.");
  expect(area.getAttribute("rows")).toBe("5");
  expect(area.getAttribute("aria-describedby")).toBe(`${area.id}-hint`);
  expect(screen.getByText("Up to 2000 characters.").id).toBe(`${area.id}-hint`);
  expect(screen.getByRole("button", { name: "What's this?" })).toBeTruthy();
  expect(area.getAttribute("aria-invalid")).toBeNull();
});

test("an error marks it invalid and is read with it", () => {
  render(<TextArea id="statement" label="Statement" error="Too long." hint="Short." className="wide" />);
  const area = screen.getByLabelText("Statement");
  expect(area.getAttribute("aria-invalid")).toBe("true");
  expect(area.getAttribute("aria-describedby")).toBe("statement-hint statement-error");
  expect(screen.getByRole("alert").textContent).toBe("Too long.");
  expect(area.closest(".wide")).toBeTruthy();
});

test("with nothing to describe it, nothing is referenced", () => {
  render(<TextArea label="Notes" disabled />);
  const area = screen.getByLabelText("Notes") as HTMLTextAreaElement;
  expect(area.getAttribute("aria-describedby")).toBeNull();
  expect(area.disabled).toBe(true);
});
